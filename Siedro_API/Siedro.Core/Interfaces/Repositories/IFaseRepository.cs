using Siedro.Core.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Repositories
{
    public interface IFaseRepository : IRepository<Fase>
    {
        Task<List<Fase>> GetByNivelAndIdiomaAsync(long nivelId, long idiomaId);
        Task<int> CountByNivelAndIdiomaAsync(long nivelId, long idiomaId);
        Task<List<Fase>> GetByIdiomaAsync(long idiomaId);
        Task<Fase> GetByIdWithIncludesAsync(long faseId);
        Task<List<long>> GetIdsByIdiomaCodigoAsync(string codigoIso, long? nivelId = null);
    }
}
