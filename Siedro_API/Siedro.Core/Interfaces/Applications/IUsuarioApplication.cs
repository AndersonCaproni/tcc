using Siedro.Core.DTOs;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Applications
{
    public interface IUsuarioApplication
    {
        Task<AuthResponseDTO> ObterPerfilAsync(long usuarioId);
        Task<AuthResponseDTO> AtualizarPerfilAsync(long usuarioId, UpdateProfileRequestDTO request);
        Task<string> AtualizarImagemPerfilAsync(long usuarioId, ArquivoImagemDTO imagem);
    }
}
