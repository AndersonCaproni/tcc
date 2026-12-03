using Siedro.Core.DTOs;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Applications
{
    public interface IAuthApplication
    {
        Task<AuthResponseDTO> LoginAsync(LoginRequestDTO request);
        Task<ConfirmacaoPendenteDTO> CadastrarAsync(RegisterRequestDTO request);
        Task LogoutAsync(LogoutRequestDTO request);
        Task<bool> IsTokenRevogadoAsync(string tokenId);
    }
}
