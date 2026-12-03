using Siedro.Core.Applications.Regras;
using Siedro.Core.DTOs;
using Siedro.Core.Exceptions;
using Siedro.Core.Interfaces.Applications;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models;
using System;
using System.Threading.Tasks;

namespace Siedro.Core.Applications
{
    public class UsuarioApplication : IUsuarioApplication
    {
        private readonly IUsuarioRepository _usuarioRepository;
        private readonly IRespostaUsuarioFactory _respostaUsuario;
        private readonly IUnitOfWork _unitOfWork;

        public UsuarioApplication(
            IUsuarioRepository usuarioRepository,
            IRespostaUsuarioFactory respostaUsuario,
            IUnitOfWork unitOfWork)
        {
            _usuarioRepository = usuarioRepository;
            _respostaUsuario = respostaUsuario;
            _unitOfWork = unitOfWork;
        }

        public async Task<AuthResponseDTO> ObterPerfilAsync(long usuarioId)
        {
            var usuario = await ObterUsuarioAsync(usuarioId);
            return await _respostaUsuario.CriarAsync(usuario, token: "");
        }

        public async Task<AuthResponseDTO> AtualizarPerfilAsync(long usuarioId, UpdateProfileRequestDTO request)
        {
            var usuario = await ObterUsuarioAsync(usuarioId);

            var nome = (request?.Nome ?? string.Empty).Trim();
            if (nome.Length < RegrasConta.TamanhoMinimoNome || nome.Length > RegrasConta.TamanhoMaximoNome)
                throw new ValidacaoException("Informe um nome válido.");
            usuario.Nome = nome;

            var trocarSenha = !string.IsNullOrEmpty(request.CurrentPassword) || !string.IsNullOrEmpty(request.NewPassword);
            if (trocarSenha)
            {
                if (string.IsNullOrEmpty(request.CurrentPassword) || string.IsNullOrEmpty(request.NewPassword))
                    throw new ValidacaoException("Para trocar a senha, informe a senha atual e a nova senha.");

                if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, usuario.SenhaHash))
                    throw new NaoAutorizadoException("Senha atual incorreta.");

                if (request.NewPassword.Length < RegrasConta.TamanhoMinimoSenha)
                    throw new ValidacaoException("A senha deve ter pelo menos {0} caracteres.", RegrasConta.TamanhoMinimoSenha);

                usuario.SenhaHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
            }

            await _unitOfWork.SaveChangesAsync();

            return await _respostaUsuario.CriarAsync(usuario, usuario.Token);
        }

        public async Task<string> AtualizarImagemPerfilAsync(long usuarioId, ArquivoImagemDTO imagem)
        {
            if (imagem?.Conteudo == null || imagem.Conteudo.Length == 0)
                throw new ValidacaoException("Nenhuma imagem enviada.");

            if (imagem.Conteudo.Length > RegrasConta.TamanhoMaximoImagemBytes)
                throw new ValidacaoException("A imagem deve ter no máximo {0} MB.", RegrasConta.TamanhoMaximoImagemBytes / (1024 * 1024));

            var contentType = string.IsNullOrWhiteSpace(imagem.ContentType) ? "image/jpeg" : imagem.ContentType.Trim().ToLowerInvariant();
            if (!contentType.StartsWith("image/", StringComparison.Ordinal) || contentType.Contains("svg"))
                throw new ValidacaoException("Envie uma imagem (JPG, PNG, WEBP ou GIF).");

            var usuario = await ObterUsuarioAsync(usuarioId);
            usuario.ImagemPerfil = $"data:{contentType};base64,{Convert.ToBase64String(imagem.Conteudo)}";
            await _unitOfWork.SaveChangesAsync();

            return usuario.ImagemPerfil;
        }

        private async Task<Usuario> ObterUsuarioAsync(long usuarioId)
        {
            return await _usuarioRepository.GetByIdAsync(usuarioId)
                ?? throw new NaoEncontradoException("Usuário não encontrado.");
        }
    }
}
