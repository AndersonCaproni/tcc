using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Siedro.Api.Configurations;
using Siedro.Api.RateLimit;
using Microsoft.Extensions.Localization;
using Siedro.Api.Recursos;
using Siedro.Core.Applications.Regras;
using Siedro.Core.DTOs;
using Siedro.Core.Interfaces.Applications;
using System.IdentityModel.Tokens.Jwt;

namespace Siedro.Api.Controllers
{
    public class AuthController : ApiControllerBase
    {
        private readonly IAuthApplication _authApplication;
        private readonly IUsuarioApplication _usuarioApplication;
        private readonly IRedefinicaoSenhaApplication _redefinicaoSenhaApplication;
        private readonly IConfirmacaoEmailApplication _confirmacaoEmailApplication;
        private readonly IStringLocalizer<MensagensApi> _mensagens;

        public AuthController(
            IAuthApplication authApplication,
            IUsuarioApplication usuarioApplication,
            IRedefinicaoSenhaApplication redefinicaoSenhaApplication,
            IConfirmacaoEmailApplication confirmacaoEmailApplication,
            IStringLocalizer<MensagensApi> mensagens)
        {
            _mensagens = mensagens;
            _authApplication = authApplication;
            _usuarioApplication = usuarioApplication;
            _redefinicaoSenhaApplication = redefinicaoSenhaApplication;
            _confirmacaoEmailApplication = confirmacaoEmailApplication;
        }

        [HttpPost("login")]
        [EnableRateLimiting(RateLimitConfig.PoliticaLogin)]
        [LimitePorEmail(RegrasEmail.Login)]
        public async Task<IActionResult> Login([FromBody] LoginRequestDTO request)
        {
            return Ok(await _authApplication.LoginAsync(request));
        }

        [HttpPost("register")]
        [EnableRateLimiting(RateLimitConfig.PoliticaCadastro)]
        public async Task<IActionResult> Register([FromBody] RegisterRequestDTO request)
        {
            return Ok(await _authApplication.CadastrarAsync(request));
        }

        [HttpPost("confirm-email")]
        [EnableRateLimiting(RateLimitConfig.PoliticaConfirmacaoEmail)]
        public async Task<IActionResult> ConfirmEmail([FromBody] ConfirmEmailRequestDTO request)
        {
            return Ok(await _confirmacaoEmailApplication.ConfirmarAsync(request));
        }

        [HttpPost("resend-confirmation")]
        [EnableRateLimiting(RateLimitConfig.PoliticaConfirmacaoEmail)]
        public async Task<IActionResult> ResendConfirmation([FromBody] ResendConfirmationRequestDTO request)
        {
            await _confirmacaoEmailApplication.ReenviarAsync(request);
            return Ok(new
            {
                message = _mensagens["Se houver uma conta aguardando confirmação, enviamos um novo código."].Value,
                reenvioEmSegundos = RegrasConta.IntervaloReenvioConfirmacaoSegundos
            });
        }

        [Authorize]
        [HttpGet("me")]
        public async Task<IActionResult> GetMe()
        {
            return Ok(await _usuarioApplication.ObterPerfilAsync(UsuarioLogadoId));
        }

        [Authorize]
        [HttpPost("logout")]
        public async Task<IActionResult> Logout()
        {
            var expiracao = long.TryParse(User.FindFirst(JwtRegisteredClaimNames.Exp)?.Value, out var segundos)
                ? DateTimeOffset.FromUnixTimeSeconds(segundos).UtcDateTime
                : DateTime.UtcNow;

            await _authApplication.LogoutAsync(new LogoutRequestDTO
            {
                UsuarioId = UsuarioLogadoId,
                TokenId = User.FindFirst(JwtRegisteredClaimNames.Jti)?.Value,
                ExpiraEm = expiracao
            });

            return Ok(new { message = _mensagens["Logout realizado com sucesso."].Value });
        }

        [Authorize]
        [HttpPost("upload-image")]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(RegrasConta.TamanhoMaximoImagemBytes + 64 * 1024)]
        public async Task<IActionResult> UploadImage(IFormFile? image)
        {
            byte[]? conteudo = null;
            if (image != null)
            {
                using var memoria = new MemoryStream();
                await image.CopyToAsync(memoria);
                conteudo = memoria.ToArray();
            }

            var url = await _usuarioApplication.AtualizarImagemPerfilAsync(UsuarioLogadoId, new ArquivoImagemDTO
            {
                Conteudo = conteudo,
                ContentType = image?.ContentType
            });

            return Ok(new { imagemPerfilUrl = url });
        }

        [Authorize]
        [HttpPut("update-profile")]
        public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequestDTO request)
        {
            return Ok(await _usuarioApplication.AtualizarPerfilAsync(UsuarioLogadoId, request));
        }

        [HttpPost("forgot-password")]
        [EnableRateLimiting(RateLimitConfig.PoliticaEsqueciSenha)]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequestDTO request)
        {
            await _redefinicaoSenhaApplication.SolicitarAsync(request);
            return Ok(new { message = _mensagens["Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha."].Value });
        }

        [HttpGet("validate-reset-code/{code}")]
        [EnableRateLimiting(RateLimitConfig.PoliticaCodigoRedefinicao)]
        public async Task<IActionResult> ValidateResetCode(string code)
        {
            if (await _redefinicaoSenhaApplication.ValidarCodigoAsync(code))
                return Ok(new { valid = true });

            return Ok(new { valid = false, message = _mensagens["Código inválido ou expirado."].Value });
        }

        [HttpPost("reset-password")]
        [EnableRateLimiting(RateLimitConfig.PoliticaCodigoRedefinicao)]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequestDTO request)
        {
            await _redefinicaoSenhaApplication.RedefinirAsync(request);
            return Ok(new { message = _mensagens["Senha redefinida com sucesso."].Value });
        }
    }
}
