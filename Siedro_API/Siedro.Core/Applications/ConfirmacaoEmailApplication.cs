using Microsoft.Extensions.Logging;
using Siedro.Core.Applications.Regras;
using Siedro.Core.Applications.Templates;
using Siedro.Core.DTOs;
using Siedro.Core.Exceptions;
using Siedro.Core.Interfaces.Applications;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Interfaces.Services;
using Siedro.Core.Models;
using System;
using System.Globalization;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace Siedro.Core.Applications
{
    public class ConfirmacaoEmailApplication : IConfirmacaoEmailApplication
    {
        private readonly IUsuarioRepository _usuarioRepository;
        private readonly IConfirmacaoEmailRepository _confirmacaoRepository;
        private readonly IRespostaUsuarioFactory _respostaUsuario;
        private readonly ITokenService _tokenService;
        private readonly IEmailService _emailService;
        private readonly IUnitOfWork _unitOfWork;
        private readonly ILogger<ConfirmacaoEmailApplication> _logger;

        public ConfirmacaoEmailApplication(
            IUsuarioRepository usuarioRepository,
            IConfirmacaoEmailRepository confirmacaoRepository,
            IRespostaUsuarioFactory respostaUsuario,
            ITokenService tokenService,
            IEmailService emailService,
            IUnitOfWork unitOfWork,
            ILogger<ConfirmacaoEmailApplication> logger)
        {
            _usuarioRepository = usuarioRepository;
            _confirmacaoRepository = confirmacaoRepository;
            _respostaUsuario = respostaUsuario;
            _tokenService = tokenService;
            _emailService = emailService;
            _unitOfWork = unitOfWork;
            _logger = logger;
        }

        public async Task<ConfirmacaoPendenteDTO> EnviarCodigoAsync(Usuario usuario)
        {
            if (usuario.Id != 0)
            {
                await VerificarLimiteEnvioAsync(usuario.Id);
                await InvalidarCodigosAsync(usuario.Id);
            }

            var codigo = GerarCodigo();
            await _confirmacaoRepository.AddAsync(new ConfirmacaoEmail
            {
                Usuario = usuario,
                CodigoHash = HashCodigo(codigo),
                Expiracao = DateTime.UtcNow.AddMinutes(RegrasConta.ValidadeConfirmacaoEmailMinutos)
            });
            await _unitOfWork.SaveChangesAsync();

            var corpo = EmailTemplates.ConfirmacaoEmail(usuario.Nome, codigo, RegrasConta.ValidadeConfirmacaoEmailMinutos);
            try
            {
                await _emailService.EnviarAsync(usuario.Email, $"{codigo} é seu código de confirmação - Siedro", corpo, EmailTemplates.ImagensPadrao());
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Falha ao enviar o e-mail de confirmação para o usuário {UsuarioId}.", usuario.Id);
            }

            return new ConfirmacaoPendenteDTO
            {
                Email = usuario.Email,
                ValidadeMinutos = RegrasConta.ValidadeConfirmacaoEmailMinutos,
                ReenvioEmSegundos = RegrasConta.IntervaloReenvioConfirmacaoSegundos
            };
        }

        public async Task ReenviarAsync(ResendConfirmationRequestDTO request)
        {
            var email = ValidadorEmail.Normalizar(request?.Email);
            if (!ValidadorEmail.EhValido(email))
                throw new ValidacaoException("Informe um e-mail válido.");

            var usuario = await _usuarioRepository.GetByEmailAsync(email);
            if (usuario == null || usuario.EmailConfirmado || !usuario.Ativo) return;

            await EnviarCodigoAsync(usuario);
        }

        public async Task<AuthResponseDTO> ConfirmarAsync(ConfirmEmailRequestDTO request)
        {
            var email = ValidadorEmail.Normalizar(request?.Email);
            var codigo = new string((request?.Codigo ?? string.Empty).Where(char.IsDigit).ToArray());

            if (string.IsNullOrEmpty(email))
                throw new ValidacaoException("Informe um e-mail válido.");
            if (codigo.Length != RegrasConta.TamanhoCodigoConfirmacao)
                throw new ValidacaoException("Informe o código de {0} dígitos.", RegrasConta.TamanhoCodigoConfirmacao);

            var usuario = await _usuarioRepository.GetByEmailAsync(email)
                ?? throw new NaoAutorizadoException("Código inválido ou expirado.");

            if (usuario.EmailConfirmado)
                throw new ConflitoException("Este e-mail já foi confirmado. Faça login.");
            if (!usuario.Ativo)
                throw new NaoAutorizadoException("Usuário inativo.");

            var registro = await _confirmacaoRepository.GetAtualByUsuarioAsync(usuario.Id);
            if (registro == null || registro.Expiracao <= DateTime.UtcNow)
                throw new NaoAutorizadoException("Código inválido ou expirado.");

            if (!CodigoConfere(codigo, registro.CodigoHash))
            {
                registro.Tentativas++;
                var restantes = RegrasConta.TentativasMaximasCodigoConfirmacao - registro.Tentativas;
                if (restantes <= 0)
                    registro.DeletedAt = DateTime.UtcNow;
                await _unitOfWork.SaveChangesAsync();

                if (restantes <= 0)
                    throw new NaoAutorizadoException("Código bloqueado após muitas tentativas. Peça um novo código.");
                throw new NaoAutorizadoException("Código incorreto. Você tem mais {0} tentativa(s).", restantes);
            }

            usuario.EmailConfirmado = true;
            await InvalidarCodigosAsync(usuario.Id);

            var token = _tokenService.GerarToken(usuario);
            usuario.Token = token;
            await _unitOfWork.SaveChangesAsync();

            return await _respostaUsuario.CriarAsync(usuario, token);
        }

        private async Task VerificarLimiteEnvioAsync(long usuarioId)
        {
            var agora = DateTime.UtcNow;

            var ultimoEnvio = await _confirmacaoRepository.GetUltimoEnvioAsync(usuarioId);
            if (ultimoEnvio != null)
            {
                var espera = RegrasConta.IntervaloReenvioConfirmacaoSegundos - (int)(agora - ultimoEnvio.Value).TotalSeconds;
                if (espera > 0)
                    throw new RateLimitExcedidoException("Aguarde {0} segundo(s) para pedir um novo código.", espera);
            }

            if (await _confirmacaoRepository.CountByUsuarioSinceAsync(usuarioId, agora.AddHours(-1)) >= RegrasConta.LimiteEnviosConfirmacaoPorHora)
                throw new RateLimitExcedidoException("Muitas tentativas. Tente novamente em 1 hora.");
        }

        private async Task InvalidarCodigosAsync(long usuarioId)
        {
            var agora = DateTime.UtcNow;
            foreach (var registro in await _confirmacaoRepository.GetNaoInvalidadosByUsuarioAsync(usuarioId))
                registro.DeletedAt = agora;
        }

        private static string GerarCodigo()
        {
            var maximo = (int)Math.Pow(10, RegrasConta.TamanhoCodigoConfirmacao);
            return RandomNumberGenerator.GetInt32(0, maximo).ToString(new string('0', RegrasConta.TamanhoCodigoConfirmacao), CultureInfo.InvariantCulture);
        }

        private static string HashCodigo(string codigo)
        {
            return Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(codigo))).ToLowerInvariant();
        }

        private static bool CodigoConfere(string codigo, string hashGravado)
        {
            if (string.IsNullOrEmpty(hashGravado)) return false;
            return CryptographicOperations.FixedTimeEquals(
                Encoding.ASCII.GetBytes(HashCodigo(codigo)),
                Encoding.ASCII.GetBytes(hashGravado));
        }
    }
}
