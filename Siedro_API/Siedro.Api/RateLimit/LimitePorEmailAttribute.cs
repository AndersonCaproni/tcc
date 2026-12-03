using Microsoft.AspNetCore.Mvc.Filters;
using Siedro.Api.Configurations;

namespace Siedro.Api.RateLimit
{
    [AttributeUsage(AttributeTargets.Method)]
    public sealed class LimitePorEmailAttribute : Attribute, IAsyncActionFilter
    {
        private readonly string _regra;

        public LimitePorEmailAttribute(string regra)
        {
            _regra = regra;
        }

        public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
        {
            var config = context.HttpContext.RequestServices.GetRequiredService<RateLimitSettings>();
            var email = config.Habilitado ? ExtrairEmail(context) : null;

            if (!string.IsNullOrWhiteSpace(email))
            {
                var limitador = context.HttpContext.RequestServices.GetRequiredService<LimitadorPorEmail>();
                var espera = limitador.TentarConsumir(_regra, email);
                if (espera != null)
                {
                    await RateLimitConfig.EscreverRespostaAsync(context.HttpContext, espera.Value, context.HttpContext.RequestAborted);
                    return;
                }
            }

            await next();
        }

        private static string? ExtrairEmail(ActionExecutingContext context)
        {
            foreach (var argumento in context.ActionArguments.Values)
            {
                if (argumento?.GetType().GetProperty("Email")?.GetValue(argumento) is string email)
                    return email;
            }
            return null;
        }
    }
}
