using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Siedro.Core.Interfaces.Applications;

namespace Siedro.Api.Controllers
{
    [Authorize]
    public class RankingController : ApiControllerBase
    {
        private readonly IRankingApplication _rankingApplication;

        public RankingController(IRankingApplication rankingApplication)
        {
            _rankingApplication = rankingApplication;
        }

        [HttpGet("global")]
        public async Task<IActionResult> GetRankingGlobal()
        {
            return Ok(await _rankingApplication.ObterRankingGlobalAsync(UsuarioLogadoId));
        }

        [HttpGet("global/idioma/{idioma}")]
        public async Task<IActionResult> GetRankingGlobalPorIdioma(string idioma)
        {
            return Ok(await _rankingApplication.ObterRankingPorIdiomaAsync(UsuarioLogadoId, idioma));
        }

        [HttpGet("nivel/{nivelId}/idioma/{idioma}")]
        public async Task<IActionResult> GetRankingPorNivel(long nivelId, string idioma)
        {
            return Ok(await _rankingApplication.ObterRankingPorNivelAsync(UsuarioLogadoId, nivelId, idioma));
        }
    }
}
