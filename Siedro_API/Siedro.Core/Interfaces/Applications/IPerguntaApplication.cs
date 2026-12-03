using Siedro.Core.DTOs;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Applications
{
    public interface IPerguntaApplication
    {
        Task<PerguntasFaseResponseDTO> ObterPerguntasDaFaseAsync(long usuarioId, long faseId, long? idiomaPerguntaId);
    }
}
