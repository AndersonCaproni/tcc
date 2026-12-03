using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Siedro.Core.Interfaces.Services;
using Siedro.Core.Models;
using Siedro.Core.Settings;
using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace Siedro.Core.Services
{
    public class TokenService : ITokenService
    {
        private readonly JwtSettings _settings;

        public TokenService(IOptions<JwtSettings> settings)
        {
            _settings = settings.Value;
        }

        public string GerarToken(Usuario usuario)
        {
            if (string.IsNullOrWhiteSpace(_settings.SecretKey))
                throw new InvalidOperationException("JWT SecretKey não configurada.");

            var chave = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_settings.SecretKey));

            var descriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.NameIdentifier, usuario.Id.ToString()),
                    new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                    new Claim(ClaimTypes.Email, usuario.Email ?? string.Empty),
                    new Claim(ClaimTypes.Name, usuario.Nome ?? string.Empty)
                }),
                Expires = DateTime.UtcNow.AddHours(_settings.ExpiracaoHoras),
                Issuer = string.IsNullOrWhiteSpace(_settings.Issuer) ? null : _settings.Issuer,
                Audience = string.IsNullOrWhiteSpace(_settings.Audience) ? null : _settings.Audience,
                SigningCredentials = new SigningCredentials(chave, SecurityAlgorithms.HmacSha256Signature)
            };

            var handler = new JwtSecurityTokenHandler();
            return handler.WriteToken(handler.CreateToken(descriptor));
        }
    }
}
