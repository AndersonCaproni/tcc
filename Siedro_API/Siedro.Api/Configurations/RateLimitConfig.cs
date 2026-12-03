using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Localization;
using Siedro.Api.Recursos;
using Siedro.Api.RateLimit;
using System.Globalization;
using System.Security.Claims;
using System.Threading.RateLimiting;

namespace Siedro.Api.Configurations
{
    public static class RateLimitConfig
    {
        public const string PoliticaLogin = "login";
        public const string PoliticaCadastro = "cadastro";
        public const string PoliticaEsqueciSenha = "esqueci-senha";
        public const string PoliticaCodigoRedefinicao = "codigo-redefinicao";
        public const string PoliticaConfirmacaoEmail = "confirmacao-email";
        public const string PoliticaIA = "ia";

        public const string MensagemLimite = "Muitas tentativas. Aguarde {0} minuto(s) e tente novamente.";

        public static IServiceCollection AddSiedroRateLimit(this IServiceCollection services, IConfiguration configuration)
        {
            var config = configuration.GetSection(RateLimitSettings.Secao).Get<RateLimitSettings>() ?? new RateLimitSettings();
            services.AddSingleton(config);
            services.AddSingleton<LimitadorPorEmail>();

            services.Configure<ForwardedHeadersOptions>(options =>
            {
                options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
                options.ForwardLimit = Math.Max(1, config.ProxiesConfiaveis);
                options.KnownNetworks.Clear();
                options.KnownProxies.Clear();
            });

            services.AddRateLimiter(options =>
            {
                options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
                options.OnRejected = (rejeitado, cancellationToken) =>
                    ResponderLimiteExcedidoAsync(rejeitado, config, cancellationToken);

                RateLimitPartition<string> Janela(string chave, RegraLimite regra) =>
                    config.Habilitado ? JanelaDeslizante(chave, regra) : RateLimitPartition.GetNoLimiter(chave);

                options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
                    Janela(ChaveUsuarioOuIp(context), UsuarioLogado(context) ? config.GlobalPorUsuario : config.GlobalPorIp));

                options.AddPolicy(PoliticaLogin, context => Janela(IpDoCliente(context), config.LoginPorIp));
                options.AddPolicy(PoliticaCadastro, context => Janela(IpDoCliente(context), config.CadastroPorIp));
                options.AddPolicy(PoliticaEsqueciSenha, context => Janela(IpDoCliente(context), config.EsqueciSenhaPorIp));
                options.AddPolicy(PoliticaCodigoRedefinicao, context => Janela(IpDoCliente(context), config.CodigoRedefinicaoPorIp));
                options.AddPolicy(PoliticaConfirmacaoEmail, context => Janela(IpDoCliente(context), config.ConfirmacaoEmailPorIp));
                options.AddPolicy(PoliticaIA, context => Janela(ChaveUsuarioOuIp(context), config.IAPorUsuario));
            });

            return services;
        }

        public static string IpDoCliente(HttpContext context) =>
            context.Connection.RemoteIpAddress?.ToString() ?? "desconhecido";

        private static bool UsuarioLogado(HttpContext context) =>
            !string.IsNullOrEmpty(context.User.FindFirstValue(ClaimTypes.NameIdentifier));

        private static string ChaveUsuarioOuIp(HttpContext context) =>
            UsuarioLogado(context)
                ? $"usuario:{context.User.FindFirstValue(ClaimTypes.NameIdentifier)}"
                : $"ip:{IpDoCliente(context)}";

        private static RateLimitPartition<string> JanelaDeslizante(string chave, RegraLimite regra) =>
            RateLimitPartition.GetSlidingWindowLimiter(chave, _ => new SlidingWindowRateLimiterOptions
            {
                PermitLimit = regra.Limite,
                Window = TimeSpan.FromSeconds(regra.JanelaSegundos),
                SegmentsPerWindow = 6,
                QueueLimit = 0,
                AutoReplenishment = true
            });

        private static async ValueTask ResponderLimiteExcedidoAsync(
            OnRejectedContext rejeitado, RateLimitSettings config, CancellationToken cancellationToken)
        {
            var http = rejeitado.HttpContext;
            var espera = rejeitado.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter)
                ? retryAfter
                : TimeSpan.FromSeconds(RegraDaRequisicao(http, config).JanelaSegundos);

            await EscreverRespostaAsync(http, espera, cancellationToken);
        }

        private static RegraLimite RegraDaRequisicao(HttpContext http, RateLimitSettings config)
        {
            var politica = http.GetEndpoint()?.Metadata.GetMetadata<EnableRateLimitingAttribute>()?.PolicyName;
            return politica switch
            {
                PoliticaLogin => config.LoginPorIp,
                PoliticaCadastro => config.CadastroPorIp,
                PoliticaEsqueciSenha => config.EsqueciSenhaPorIp,
                PoliticaCodigoRedefinicao => config.CodigoRedefinicaoPorIp,
                PoliticaConfirmacaoEmail => config.ConfirmacaoEmailPorIp,
                PoliticaIA => config.IAPorUsuario,
                _ => UsuarioLogado(http) ? config.GlobalPorUsuario : config.GlobalPorIp
            };
        }

        public static async Task EscreverRespostaAsync(HttpContext http, TimeSpan espera, CancellationToken cancellationToken)
        {
            var segundos = Math.Max(1, (int)Math.Ceiling(espera.TotalSeconds));
            var minutos = Math.Max(1, (int)Math.Ceiling(espera.TotalMinutes));
            var mensagens = http.RequestServices.GetRequiredService<IStringLocalizer<MensagensApi>>();

            http.Response.StatusCode = StatusCodes.Status429TooManyRequests;
            http.Response.Headers.RetryAfter = segundos.ToString(CultureInfo.InvariantCulture);
            await http.Response.WriteAsJsonAsync(new { message = mensagens[MensagemLimite, minutos].Value }, cancellationToken);
        }
    }
}
