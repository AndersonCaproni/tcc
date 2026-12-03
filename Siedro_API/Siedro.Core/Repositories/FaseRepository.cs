using Microsoft.EntityFrameworkCore;
using Siedro.Core.DataBase;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Repositories
{
    public class FaseRepository : Repository<Fase>, IFaseRepository
    {
        public FaseRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<List<Fase>> GetByNivelAndIdiomaAsync(long nivelId, long idiomaId)
        {
            return await _dbSet
                .Where(f => f.NivelId == nivelId && f.IdiomaId == idiomaId)
                .OrderBy(f => f.Ordem)
                .ToListAsync();
        }

        public async Task<int> CountByNivelAndIdiomaAsync(long nivelId, long idiomaId)
        {
            return await _dbSet.CountAsync(f => f.NivelId == nivelId && f.IdiomaId == idiomaId);
        }

        public async Task<List<Fase>> GetByIdiomaAsync(long idiomaId)
        {
            return await _dbSet
                .Include(f => f.Nivel)
                .Where(f => f.IdiomaId == idiomaId)
                .OrderBy(f => f.Nivel.Ordem)
                .ThenBy(f => f.Ordem)
                .ToListAsync();
        }

        public async Task<Fase> GetByIdWithIncludesAsync(long faseId)
        {
            return await _dbSet
                .Include(f => f.Nivel)
                .Include(f => f.Idioma)
                .FirstOrDefaultAsync(f => f.Id == faseId);
        }

        public async Task<List<long>> GetIdsByIdiomaCodigoAsync(string codigoIso, long? nivelId = null)
        {
            var query = _dbSet.Where(f => f.Idioma.CodigoIso == codigoIso);
            if (nivelId.HasValue)
                query = query.Where(f => f.NivelId == nivelId.Value);

            return await query.Select(f => f.Id).ToListAsync();
        }
    }
}
