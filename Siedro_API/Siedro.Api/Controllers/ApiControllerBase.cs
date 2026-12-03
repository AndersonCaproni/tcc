using Microsoft.AspNetCore.Mvc;
using Siedro.Api.Configurations;
using Siedro.Core.Exceptions;
using System.Security.Claims;

namespace Siedro.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public abstract class ApiControllerBase : ControllerBase
    {
        protected long UsuarioLogadoId
        {
            get
            {
                var valor = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (string.IsNullOrEmpty(valor) || !long.TryParse(valor, out var usuarioId))
                    throw new NaoAutorizadoException("Usuário inválido no token.");
                return usuarioId;
            }
        }

        protected string ObterIpOrigem() => RateLimitConfig.IpDoCliente(HttpContext);
    }
}
