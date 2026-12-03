using Microsoft.EntityFrameworkCore;
using Siedro.Core.DataBase;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Repositories
{
    public class UsuarioFaseRepository : Repository<UsuarioFase>, IUsuarioFaseRepository
    {
        public UsuarioFaseRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<List<UsuarioFase>> GetByUsuarioAsync(long usuarioId)
        {
            return await _dbSet.Where(uf => uf.UsuarioId == usuarioId).ToListAsync();
        }

        public async Task<UsuarioFase> GetByUsuarioAndFaseAsync(long usuarioId, long faseId)
        {
            return await _dbSet.FirstOrDefaultAsync(uf => uf.UsuarioId == usuarioId && uf.FaseId == faseId);
        }
    }
}
