using Microsoft.AspNetCore.Mvc;
using Siedro.Core.DTOs;
using Siedro.Core.Interfaces.Applications;

namespace Siedro.Api.Controllers
{
    public class ContatoController : ApiControllerBase
    {
        private readonly IContatoApplication _contatoApplication;

        public ContatoController(IContatoApplication contatoApplication)
        {
            _contatoApplication = contatoApplication;
        }

        [HttpPost]
        public async Task<IActionResult> Enviar([FromBody] ContatoRequestDTO request)
        {
            return Ok(await _contatoApplication.EnviarAsync(request, ObterIpOrigem()));
        }
    }
}
