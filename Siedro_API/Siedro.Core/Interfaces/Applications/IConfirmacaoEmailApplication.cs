using Siedro.Core.DTOs;
using Siedro.Core.Models;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Applications
{
    public interface IConfirmacaoEmailApplication
    {
        Task<ConfirmacaoPendenteDTO> EnviarCodigoAsync(Usuario usuario);

        Task ReenviarAsync(ResendConfirmationRequestDTO request);

        Task<AuthResponseDTO> ConfirmarAsync(ConfirmEmailRequestDTO request);
    }
}
