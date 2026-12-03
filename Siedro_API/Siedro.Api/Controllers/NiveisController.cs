using Microsoft.AspNetCore.Mvc;
using Siedro.Core.Interfaces.Applications;

namespace Siedro.Api.Controllers
{
    public class NiveisController : ApiControllerBase
    {
        private readonly ITrilhaApplication _trilhaApplication;

        public NiveisController(ITrilhaApplication trilhaApplication)
        {
            _trilhaApplication = trilhaApplication;
        }

        [HttpGet]
        public async Task<IActionResult> GetNiveis()
        {
            return Ok(await _trilhaApplication.ListarNiveisAsync());
        }
    }
}
