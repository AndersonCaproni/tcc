using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Localization;
using Siedro.Api.Middlewares;
using Siedro.Api.Recursos;
using Siedro.Core.Applications.Regras;
using System.Globalization;

namespace Siedro.Api.Configurations
{
    public static class ApiConfig
    {
        public const string PoliticaCors = "AllowAll";

        public static IServiceCollection AddSiedroApi(this IServiceCollection services)
        {
            services.AddControllers()
                .ConfigureApiBehaviorOptions(options =>
                {
                    options.InvalidModelStateResponseFactory = context =>
                    {
                        var mensagens = context.HttpContext.RequestServices.GetRequiredService<IStringLocalizer<MensagensApi>>();
                        var erros = context.ModelState
                            .Where(e => e.Value?.Errors.Count > 0)
                            .ToDictionary(e => e.Key, e => e.Value!.Errors.Select(x => x.ErrorMessage).ToArray());

                        if (erros.Values.SelectMany(m => m).Any(m => m.Contains("Request body too large", StringComparison.OrdinalIgnoreCase)))
                        {
                            var limiteMb = RegrasConta.TamanhoMaximoImagemBytes / (1024 * 1024);
                            return new ObjectResult(new { message = mensagens["Arquivo muito grande. O limite é {0} MB.", limiteMb].Value })
                            {
                                StatusCode = StatusCodes.Status413PayloadTooLarge
                            };
                        }

                        return new BadRequestObjectResult(new { message = mensagens["Dados inválidos na requisição."].Value, errors = erros });
                    };
                });

            services.AddLocalization();
            services.Configure<RequestLocalizationOptions>(options =>
            {
                var culturas = IdiomasInterface.Suportados.Select(c => new CultureInfo(c)).ToList();
                options.DefaultRequestCulture = new RequestCulture(IdiomasInterface.Original);
                options.SupportedCultures = culturas;
                options.SupportedUICultures = culturas;
                options.RequestCultureProviders = new List<IRequestCultureProvider> { new AcceptLanguageHeaderRequestCultureProvider() };
            });

            services.AddExceptionHandler<GlobalExceptionHandler>();
            services.AddProblemDetails();

            services.AddCors(options =>
                options.AddPolicy(PoliticaCors, policy => policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader()));

            return services;
        }
    }
}
