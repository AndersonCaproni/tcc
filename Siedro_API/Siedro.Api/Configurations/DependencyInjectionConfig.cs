using Microsoft.EntityFrameworkCore;
using Siedro.Core.Applications;
using Siedro.Core.Applications.Avaliacao;
using Siedro.Core.DataBase;
using Siedro.Core.Interfaces.Applications;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Interfaces.Services;
using Siedro.Core.Repositories;
using Siedro.Core.Services;
using Siedro.Core.Settings;

namespace Siedro.Api.Configurations
{
    public static class DependencyInjectionConfig
    {
        public static IServiceCollection AddSiedroBancoDeDados(this IServiceCollection services, IConfiguration configuration)
        {
            var connectionString = configuration.GetConnectionString("DefaultConnection");
            if (string.IsNullOrWhiteSpace(connectionString))
                throw new InvalidOperationException("Connection string não configurada (CONNECTIONSTRINGS__DEFAULTCONNECTION).");

            services.AddSingleton<AuditInterceptor>();
            services.AddDbContext<ApplicationDbContext>((sp, options) =>
            {
                options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString))
                       .AddInterceptors(sp.GetRequiredService<AuditInterceptor>());
            });

            return services;
        }

        public static IServiceCollection AddSiedroRepositorios(this IServiceCollection services)
        {
            services.AddScoped<IUnitOfWork, UnitOfWork>();
            services.AddScoped(typeof(IRepository<>), typeof(Repository<>));
            services.AddScoped<IUsuarioRepository, UsuarioRepository>();
            services.AddScoped<IIdiomaRepository, IdiomaRepository>();
            services.AddScoped<INivelRepository, NivelRepository>();
            services.AddScoped<IFaseRepository, FaseRepository>();
            services.AddScoped<IPerguntaRepository, PerguntaRepository>();
            services.AddScoped<IHistoricoRespostaRepository, HistoricoRespostaRepository>();
            services.AddScoped<IUsuarioFaseRepository, UsuarioFaseRepository>();
            services.AddScoped<IUsuarioNivelIdiomaRepository, UsuarioNivelIdiomaRepository>();
            services.AddScoped<ILimiteIARepository, LimiteIARepository>();
            services.AddScoped<ITokenRevogadoRepository, TokenRevogadoRepository>();
            services.AddScoped<IRedefinicaoSenhaRepository, RedefinicaoSenhaRepository>();
            services.AddScoped<ITentativaRedefinicaoSenhaRepository, TentativaRedefinicaoSenhaRepository>();
            services.AddScoped<IConfirmacaoEmailRepository, ConfirmacaoEmailRepository>();
            services.AddScoped<IRankingRepository, RankingRepository>();
            services.AddScoped<ITraducaoConteudoRepository, TraducaoConteudoRepository>();
            return services;
        }

        public static IServiceCollection AddSiedroServicos(this IServiceCollection services, IConfiguration configuration)
        {
            services.Configure<JwtSettings>(configuration.GetSection("JwtSettings"));
            services.Configure<GeminiSettings>(configuration.GetSection("GeminiSettings"));
            services.Configure<EmailSettings>(configuration.GetSection("EmailSettings"));
            services.Configure<AppSettings>(configuration.GetSection("AppSettings"));

            var timeoutGemini = configuration.GetSection("GeminiSettings").Get<GeminiSettings>()?.TimeoutSegundos ?? 30;
            services.AddHttpClient<IInteligenciaArtificialService, GeminiService>(client =>
                client.Timeout = TimeSpan.FromSeconds(timeoutGemini));

            services.AddTransient<IEmailService, EmailService>();
            services.AddSingleton<ITokenService, TokenService>();
            return services;
        }

        public static IServiceCollection AddSiedroApplications(this IServiceCollection services)
        {
            services.AddMemoryCache();

            services.AddScoped<IAuthApplication, AuthApplication>();
            services.AddScoped<IUsuarioApplication, UsuarioApplication>();
            services.AddScoped<IRedefinicaoSenhaApplication, RedefinicaoSenhaApplication>();
            services.AddScoped<IConfirmacaoEmailApplication, ConfirmacaoEmailApplication>();
            services.AddScoped<IIdiomaApplication, IdiomaApplication>();
            services.AddScoped<ITrilhaApplication, TrilhaApplication>();
            services.AddScoped<IPerguntaApplication, PerguntaApplication>();
            services.AddScoped<IAvaliacaoFaseApplication, AvaliacaoFaseApplication>();
            services.AddScoped<IRankingApplication, RankingApplication>();
            services.AddScoped<IContatoApplication, ContatoApplication>();
            services.AddScoped<IProgressaoNivelApplication, ProgressaoNivelApplication>();
            services.AddScoped<ILimiteIAApplication, LimiteIAApplication>();
            services.AddScoped<ITraducaoConteudoApplication, TraducaoConteudoApplication>();
            services.AddScoped<IRespostaUsuarioFactory, RespostaUsuarioFactory>();

            services.AddScoped<IAvaliadorResposta, AvaliadorMultiplaEscolha>();
            services.AddScoped<IAvaliadorResposta, AvaliadorRespostaAberta>();
            services.AddScoped<IAvaliadorRespostaFactory, AvaliadorRespostaFactory>();
            return services;
        }
    }
}
