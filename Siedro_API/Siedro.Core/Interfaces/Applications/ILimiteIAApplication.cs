using Siedro.Core.DTOs;
using Siedro.Core.Models;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Applications
{
    public interface ILimiteIAApplication
    {
        Task<LimiteIA> ObterDoDiaAsync(long usuarioId);
        bool Atingido(LimiteIA limite);
        void Registrar(LimiteIA limite, int perguntasGeradas);

        Task<StatusLimiteIADTO> ObterStatusAsync(long usuarioId);
    }
}
