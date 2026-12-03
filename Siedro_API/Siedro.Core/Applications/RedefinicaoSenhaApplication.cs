using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Siedro.Core.Applications.Regras;
using Siedro.Core.Applications.Templates;
using Siedro.Core.DTOs;
using Siedro.Core.Exceptions;
using Siedro.Core.Interfaces.Applications;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Interfaces.Services;
using Siedro.Core.Models;
using Siedro.Core.Settings;
using System;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace Siedro.Core.Applications
{
    public class RedefinicaoSenhaApplication : IRedefinicaoSenhaApplication
    {
        private readonly IUsuarioRepository _usuarioRepository;
        private readonly IRedefinicaoSenhaRepository _redefinicaoSenhaRepository;
        private readonly ITentativaRedefinicaoSenhaRepository _tentativaRepository;
        private readonly IEmailService _emailService;
        private readonly IUnitOfWork _unitOfWork;
        private readonly AppSettings _appSettings;
        private readonly ILogger<RedefinicaoSenhaApplication> _logger;

        public RedefinicaoSenhaApplication(
            IUsuarioRepository usuarioRepository,
            IRedefinicaoSenhaRepository redefinicaoSenhaRepository,
            ITentativaRedefinicaoSenhaRepository tentativaRepository,
            IEmailService emailService,
            IUnitOfWork unitOfWork,
            IOptions<AppSettings> appSettings,
            ILogger<RedefinicaoSenhaApplication> logger)
        {
            _usuarioRepository = usuarioRepository;
            _redefinicaoSenhaRepository = redefinicaoSenhaRepository;
            _tentativaRepository = tentativaRepository;
            _emailService = emailService;
            _unitOfWork = unitOfWork;
            _appSettings = appSettings.Value;
            _logger = logger;
        }

        public async Task SolicitarAsync(ForgotPasswordRequestDTO request)
        {
            var email = ValidadorEmail.Normalizar(request?.Email);
            if (string.IsNullOrEmpty(email))
                throw new ValidacaoException("Informe o e-mail.");

            var desde = DateTime.UtcNow.AddHours(-1);
            if (await _tentativaRepository.CountByEmailSinceAsync(email, desde) >= RegrasConta.LimiteSolicitacoesRedefinicaoPorHora)
                throw new RateLimitExcedidoException("Muitas tentativas. Tente novamente em 1 hora.");

            await _tentativaRepository.AddAsync(new TentativaRedefinicaoSenha { Email = email });
            await _unitOfWork.SaveChangesAsync();

            var usuario = await _usuarioRepository.GetByEmailAsync(email);
            if (usuario == null) return;

            await InvalidarCodigosAsync(usuario.Id);

            var codigo = GerarCodigo();
            await _redefinicaoSenhaRepository.AddAsync(new RedefinicaoSenha
            {
                UsuarioId = usuario.Id,
                Codigo = HashCodigo(codigo),
                Expiracao = DateTime.UtcNow.AddMinutes(RegrasConta.ValidadeRedefinicaoMinutos)
            });
            await _unitOfWork.SaveChangesAsync();

            var link = $"{_appSettings.FrontendUrl?.TrimEnd('/')}/{codigo}";
            var corpo = EmailTemplates.RedefinicaoSenha(usuario.Nome, link, RegrasConta.ValidadeRedefinicaoMinutos);

            try
            {
                await _emailService.EnviarAsync(usuario.Email, "Redefinição de senha - Siedro", corpo, EmailTemplates.ImagensPadrao());
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Falha ao enviar o e-mail de redefinição de senha para o usuário {UsuarioId}.", usuario.Id);
            }
        }

        public async Task<bool> ValidarCodigoAsync(string codigo)
        {
            return await ObterRegistroValidoAsync(codigo) != null;
        }

        public async Task RedefinirAsync(ResetPasswordRequestDTO request)
        {
            if (string.IsNullOrWhiteSpace(request?.Codigo))
                throw new NaoAutorizadoException("Código inválido.");

            if (string.IsNullOrWhiteSpace(request.NovaSenha) || string.IsNullOrWhiteSpace(request.ConfirmarSenha))
                throw new ValidacaoException("Senha inválida.");

            if (request.NovaSenha != request.ConfirmarSenha)
                throw new ValidacaoException("As senhas não coincidem.");

            if (request.NovaSenha.Length < RegrasConta.TamanhoMinimoSenha)
                throw new ValidacaoException("A senha deve ter pelo menos {0} caracteres.", RegrasConta.TamanhoMinimoSenha);

            var registro = await ObterRegistroValidoAsync(request.Codigo)
                ?? throw new NaoAutorizadoException("Código inválido ou expirado.");

            var usuario = await _usuarioRepository.GetByIdAsync(registro.UsuarioId)
                ?? throw new NaoAutorizadoException("Código inválido ou expirado.");

            usuario.SenhaHash = BCrypt.Net.BCrypt.HashPassword(request.NovaSenha);
            usuario.EmailConfirmado = true;
            await InvalidarCodigosAsync(usuario.Id);
            await _unitOfWork.SaveChangesAsync();
        }

        private async Task<RedefinicaoSenha> ObterRegistroValidoAsync(string codigo)
        {
            if (string.IsNullOrWhiteSpace(codigo)) return null;

            var registro = await _redefinicaoSenhaRepository.GetByCodigoHashAsync(HashCodigo(codigo.Trim()));
            return registro != null && registro.Expiracao > DateTime.UtcNow ? registro : null;
        }

        private async Task InvalidarCodigosAsync(long usuarioId)
        {
            var agora = DateTime.UtcNow;
            foreach (var registro in await _redefinicaoSenhaRepository.GetNaoInvalidadosByUsuarioAsync(usuarioId))
                registro.DeletedAt = agora;
        }

        private static string GerarCodigo()
        {
            return Convert.ToHexString(RandomNumberGenerator.GetBytes(32)).ToLowerInvariant();
        }

        private static string HashCodigo(string codigo)
        {
            return Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(codigo))).ToLowerInvariant();
        }
    }
}
