using Siedro.Core.DTOs;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Applications
{
    public interface IRankingApplication
    {
        Task<RankingResponseDTO> ObterRankingGlobalAsync(long usuarioId);
        Task<RankingResponseDTO> ObterRankingPorIdiomaAsync(long usuarioId, string idiomaCodigoIso);
        Task<RankingResponseDTO> ObterRankingPorNivelAsync(long usuarioId, long nivelId, string idiomaCodigoIso);
    }
}
