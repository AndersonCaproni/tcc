using Microsoft.EntityFrameworkCore;
using Siedro.Core.DataBase;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Repositories
{
    public class NivelRepository : Repository<Nivel>, INivelRepository
    {
        public NivelRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<List<Nivel>> GetAllOrderedAsync()
        {
            return await _dbSet
                .OrderBy(n => n.Ordem)
                .ToListAsync();
        }
    }
}
