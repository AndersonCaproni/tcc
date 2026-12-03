using Microsoft.AspNetCore.Mvc;
using Siedro.Core.Interfaces.Applications;

namespace Siedro.Api.Controllers
{
    public class IdiomasController : ApiControllerBase
    {
        private readonly IIdiomaApplication _idiomaApplication;

        public IdiomasController(IIdiomaApplication idiomaApplication)
        {
            _idiomaApplication = idiomaApplication;
        }

        [HttpGet]
        public async Task<IActionResult> GetIdiomas()
        {
            return Ok(await _idiomaApplication.ListarAtivosAsync());
        }
    }
}
