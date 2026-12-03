using Siedro.Core.DTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Applications
{
    public interface ITrilhaApplication
    {
        Task<List<NivelDTO>> ListarNiveisAsync();
        Task<List<FaseDTO>> ListarFasesAsync(long nivelId, long idiomaId);
        Task<DashboardIdiomaDTO> ObterDashboardAsync(long usuarioId, string idiomaCodigoIso);
        Task<List<FaseProgressoDTO>> ObterProgressoAsync(long usuarioId);
    }
}
