using Microsoft.EntityFrameworkCore;
using Siedro.Core.DataBase;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models;
using System.Threading.Tasks;

namespace Siedro.Core.Repositories
{
    public class LimiteIARepository : Repository<LimiteIA>, ILimiteIARepository
    {
        public LimiteIARepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<LimiteIA> GetByUsuarioAsync(long usuarioId)
        {
            return await _dbSet.FirstOrDefaultAsync(l => l.UsuarioId == usuarioId);
        }
    }
}
