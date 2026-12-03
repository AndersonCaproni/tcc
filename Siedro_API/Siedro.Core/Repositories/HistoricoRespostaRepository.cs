using Microsoft.EntityFrameworkCore;
using Siedro.Core.DataBase;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Repositories
{
    public class HistoricoRespostaRepository : Repository<HistoricoResposta>, IHistoricoRespostaRepository
    {
        public HistoricoRespostaRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<List<HistoricoResposta>> GetUltimasByUsuarioAndIdiomaAsync(long usuarioId, long idiomaId, int quantidade)
        {
            return await _dbSet
                .AsNoTracking()
                .Include(h => h.Pergunta)
                    .ThenInclude(p => p.Fase)
                        .ThenInclude(f => f.Nivel)
                .Where(h => h.UsuarioId == usuarioId && h.Pergunta.IdiomaId == idiomaId)
                .OrderByDescending(h => h.CreatedAt)
                .ThenByDescending(h => h.Id)
                .Take(quantidade)
                .ToListAsync();
        }
    }
}
