using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Siedro.Api.Configurations;
using Siedro.Core.DTOs;
using Siedro.Core.Interfaces.Applications;

namespace Siedro.Api.Controllers
{
    [Authorize]
    public class GameController : ApiControllerBase
    {
        private readonly ITrilhaApplication _trilhaApplication;
        private readonly IPerguntaApplication _perguntaApplication;
        private readonly IAvaliacaoFaseApplication _avaliacaoFaseApplication;
        private readonly ILimiteIAApplication _limiteIAApplication;

        public GameController(
            ITrilhaApplication trilhaApplication,
            IPerguntaApplication perguntaApplication,
            IAvaliacaoFaseApplication avaliacaoFaseApplication,
            ILimiteIAApplication limiteIAApplication)
        {
            _limiteIAApplication = limiteIAApplication;
            _trilhaApplication = trilhaApplication;
            _perguntaApplication = perguntaApplication;
            _avaliacaoFaseApplication = avaliacaoFaseApplication;
        }

        [HttpGet("niveis")]
        public async Task<IActionResult> GetNiveis()
        {
            return Ok(await _trilhaApplication.ListarNiveisAsync());
        }

        [HttpGet("fases/{nivelId}")]
        public async Task<IActionResult> GetFases(long nivelId, [FromQuery] long idiomaId = 1)
        {
            return Ok(await _trilhaApplication.ListarFasesAsync(nivelId, idiomaId));
        }

        [HttpGet("limite-ia")]
        public async Task<IActionResult> GetLimiteIA()
        {
            return Ok(await _limiteIAApplication.ObterStatusAsync(UsuarioLogadoId));
        }

        [HttpGet("perguntas")]
        [EnableRateLimiting(RateLimitConfig.PoliticaIA)]
        public async Task<IActionResult> GetPerguntas([FromQuery] long faseId, [FromQuery] long? idiomaId)
        {
            return Ok(await _perguntaApplication.ObterPerguntasDaFaseAsync(UsuarioLogadoId, faseId, idiomaId));
        }

        [HttpPost("responder")]
        [EnableRateLimiting(RateLimitConfig.PoliticaIA)]
        public async Task<IActionResult> ResponderFase([FromBody] ResponderFaseCompletoRequestDTO request)
        {
            return Ok(await _avaliacaoFaseApplication.ResponderFaseAsync(UsuarioLogadoId, request));
        }

        [HttpGet("progresso")]
        public async Task<IActionResult> GetProgresso()
        {
            return Ok(await _trilhaApplication.ObterProgressoAsync(UsuarioLogadoId));
        }

        [HttpGet("dashboard/{idiomaCodigoIso}")]
        public async Task<IActionResult> GetDashboard(string idiomaCodigoIso)
        {
            return Ok(await _trilhaApplication.ObterDashboardAsync(UsuarioLogadoId, idiomaCodigoIso));
        }
    }
}
