using Siedro.Core.DTOs;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Applications
{
    public interface IContatoApplication
    {
        Task<ContatoResponseDTO> EnviarAsync(ContatoRequestDTO request, string ipOrigem);
    }
}
