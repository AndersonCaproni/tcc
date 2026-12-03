using Microsoft.EntityFrameworkCore;
using Siedro.Core.DataBase;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Repositories
{
    public class IdiomaRepository : Repository<Idioma>, IIdiomaRepository
    {
        public IdiomaRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<Idioma> GetByCodigoIsoAsync(string codigoIso)
        {
            return await _dbSet.FirstOrDefaultAsync(i => i.CodigoIso == codigoIso);
        }

        public async Task<IEnumerable<Idioma>> GetAtivosAsync()
        {
            return await _dbSet.Where(i => i.Ativo).ToListAsync();
        }
    }
}
