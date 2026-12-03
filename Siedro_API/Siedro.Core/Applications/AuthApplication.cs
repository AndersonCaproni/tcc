using Siedro.Core.Applications.Regras;
using Siedro.Core.DTOs;
using Siedro.Core.Exceptions;
using Siedro.Core.Interfaces.Applications;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Interfaces.Services;
using Siedro.Core.Models;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Applications
{
    public class AuthApplication : IAuthApplication
    {
        private readonly IUsuarioRepository _usuarioRepository;
        private readonly INivelRepository _nivelRepository;
        private readonly IIdiomaRepository _idiomaRepository;
        private readonly IRespostaUsuarioFactory _respostaUsuario;
        private readonly ITokenRevogadoRepository _tokenRevogadoRepository;
        private readonly IConfirmacaoEmailApplication _confirmacaoEmail;
        private readonly ITokenService _tokenService;
        private readonly IUnitOfWork _unitOfWork;

        public AuthApplication(
            IUsuarioRepository usuarioRepository,
            INivelRepository nivelRepository,
            IIdiomaRepository idiomaRepository,
            IRespostaUsuarioFactory respostaUsuario,
            ITokenRevogadoRepository tokenRevogadoRepository,
            IConfirmacaoEmailApplication confirmacaoEmail,
            ITokenService tokenService,
            IUnitOfWork unitOfWork)
        {
            _usuarioRepository = usuarioRepository;
            _nivelRepository = nivelRepository;
            _idiomaRepository = idiomaRepository;
            _respostaUsuario = respostaUsuario;
            _tokenRevogadoRepository = tokenRevogadoRepository;
            _confirmacaoEmail = confirmacaoEmail;
            _tokenService = tokenService;
            _unitOfWork = unitOfWork;
        }

        public async Task<AuthResponseDTO> LoginAsync(LoginRequestDTO request)
        {
            var email = ValidadorEmail.Normalizar(request?.Email);
            if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(request.Password))
                throw new ValidacaoException("Informe e-mail e senha.");

            var usuario = await _usuarioRepository.GetByEmailAsync(email);
            if (usuario == null || !BCrypt.Net.BCrypt.Verify(request.Password, usuario.SenhaHash))
                throw new NaoAutorizadoException("Credenciais inválidas.");

            if (!usuario.Ativo)
                throw new NaoAutorizadoException("Usuário inativo.");

            if (!usuario.EmailConfirmado)
                throw new EmailNaoConfirmadoException("Confirme seu e-mail para entrar. Use o código que enviamos para {0}.", usuario.Email);

            var token = _tokenService.GerarToken(usuario);
            usuario.Token = token;
            await _unitOfWork.SaveChangesAsync();

            return await _respostaUsuario.CriarAsync(usuario, token);
        }

        public async Task<ConfirmacaoPendenteDTO> CadastrarAsync(RegisterRequestDTO request)
        {
            var nome = (request?.Nome ?? string.Empty).Trim();
            var email = ValidadorEmail.Normalizar(request?.Email);
            var senha = request?.Password ?? string.Empty;

            if (nome.Length < RegrasConta.TamanhoMinimoNome || nome.Length > RegrasConta.TamanhoMaximoNome)
                throw new ValidacaoException("Informe um nome válido.");
            if (!ValidadorEmail.EhValido(email))
                throw new ValidacaoException("Informe um e-mail válido.");
            if (senha.Length < RegrasConta.TamanhoMinimoSenha)
                throw new ValidacaoException("A senha deve ter pelo menos {0} caracteres.", RegrasConta.TamanhoMinimoSenha);

            var existente = await _usuarioRepository.GetByEmailAsync(email);
            if (existente != null)
            {
                if (existente.EmailConfirmado)
                    throw new ConflitoException("Email já está em uso.");

                existente.Nome = nome;
                existente.SenhaHash = BCrypt.Net.BCrypt.HashPassword(senha);
                return await _confirmacaoEmail.EnviarCodigoAsync(existente);
            }

            var nivelInicial = (await _nivelRepository.GetAllOrderedAsync()).FirstOrDefault()
                ?? throw new InvalidOperationException("Níveis não configurados no sistema.");

            var usuario = new Usuario
            {
                Nome = nome,
                Email = email,
                SenhaHash = BCrypt.Net.BCrypt.HashPassword(senha),
                PontuacaoTotal = 0,
                Ativo = true,
                EmailConfirmado = false
            };

            foreach (var idioma in await _idiomaRepository.GetAtivosAsync())
            {
                usuario.UsuarioNiveisIdiomas.Add(new UsuarioNivelIdioma
                {
                    IdiomaId = idioma.Id,
                    NivelId = nivelInicial.Id,
                    Pontuacao = 0
                });
            }

            await _usuarioRepository.AddAsync(usuario);

            return await _confirmacaoEmail.EnviarCodigoAsync(usuario);
        }

        public async Task LogoutAsync(LogoutRequestDTO request)
        {
            if (request == null || string.IsNullOrWhiteSpace(request.TokenId)) return;

            if (!await _tokenRevogadoRepository.ExistsAsync(request.TokenId))
            {
                await _tokenRevogadoRepository.AddAsync(new TokenRevogado
                {
                    TokenId = request.TokenId,
                    UsuarioId = request.UsuarioId,
                    DataExpiracao = request.ExpiraEm
                });
            }

            var usuario = await _usuarioRepository.GetByIdAsync(request.UsuarioId);
            if (usuario != null)
                usuario.Token = null;

            await _unitOfWork.SaveChangesAsync();
        }

        public async Task<bool> IsTokenRevogadoAsync(string tokenId)
        {
            if (string.IsNullOrWhiteSpace(tokenId)) return false;
            return await _tokenRevogadoRepository.ExistsAsync(tokenId);
        }
    }
}
