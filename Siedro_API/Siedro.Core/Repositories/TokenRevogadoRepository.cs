using Microsoft.EntityFrameworkCore;
using Siedro.Core.DataBase;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models;
using System.Threading.Tasks;

namespace Siedro.Core.Repositories
{
    public class TokenRevogadoRepository : Repository<TokenRevogado>, ITokenRevogadoRepository
    {
        public TokenRevogadoRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<bool> ExistsAsync(string tokenId)
        {
            return await _dbSet.AnyAsync(t => t.TokenId == tokenId);
        }
    }
}
