using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Localization;
using Microsoft.IdentityModel.Tokens;
using Siedro.Api.Recursos;
using Siedro.Core.Interfaces.Applications;
using Siedro.Core.Settings;
using System.Text;

namespace Siedro.Api.Configurations
{
    public static class AutenticacaoConfig
    {
        public static IServiceCollection AddSiedroAutenticacao(this IServiceCollection services, IConfiguration configuration)
        {
            var jwt = configuration.GetSection("JwtSettings").Get<JwtSettings>() ?? new JwtSettings();

            if (string.IsNullOrWhiteSpace(jwt.SecretKey) || Encoding.UTF8.GetByteCount(jwt.SecretKey) < 32)
                throw new InvalidOperationException("JWT_KEY ausente ou curta: use pelo menos 32 caracteres.");

            services
                .AddAuthentication(options =>
                {
                    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
                })
                .AddJwtBearer(options =>
                {
                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuerSigningKey = true,
                        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.SecretKey)),
                        ValidateIssuer = true,
                        ValidIssuer = jwt.Issuer,
                        ValidateAudience = true,
                        ValidAudience = jwt.Audience,
                        ValidateLifetime = true,
                        ClockSkew = TimeSpan.Zero
                    };

                    options.Events = new JwtBearerEvents
                    {
                        OnTokenValidated = async context =>
                        {
                            var tokenId = context.SecurityToken?.Id;
                            var auth = context.HttpContext.RequestServices.GetRequiredService<IAuthApplication>();
                            if (await auth.IsTokenRevogadoAsync(tokenId))
                                context.Fail("Token revogado.");
                        },

                        OnChallenge = async context =>
                        {
                            context.HandleResponse();
                            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                            var mensagens = context.HttpContext.RequestServices.GetRequiredService<IStringLocalizer<MensagensApi>>();
                            await context.Response.WriteAsJsonAsync(new { message = mensagens["Sessão expirada ou inválida. Faça login novamente."].Value });
                        }
                    };
                });

            return services;
        }
    }
}
