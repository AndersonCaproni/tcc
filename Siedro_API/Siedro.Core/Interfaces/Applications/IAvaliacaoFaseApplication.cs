using Siedro.Core.DTOs;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Applications
{
    public interface IAvaliacaoFaseApplication
    {
        Task<ResultadoFaseDTO> ResponderFaseAsync(long usuarioId, ResponderFaseCompletoRequestDTO request);
    }
}
