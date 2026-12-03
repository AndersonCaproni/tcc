using Microsoft.EntityFrameworkCore;
using Siedro.Core.DataBase;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Repositories
{
    public class RedefinicaoSenhaRepository : Repository<RedefinicaoSenha>, IRedefinicaoSenhaRepository
    {
        public RedefinicaoSenhaRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<List<RedefinicaoSenha>> GetNaoInvalidadosByUsuarioAsync(long usuarioId)
        {
            return await _dbSet
                .Where(r => r.UsuarioId == usuarioId && r.DeletedAt == null)
                .ToListAsync();
        }

        public async Task<RedefinicaoSenha> GetByCodigoHashAsync(string codigoHash)
        {
            return await _dbSet
                .Where(r => r.Codigo == codigoHash && r.DeletedAt == null)
                .OrderByDescending(r => r.CreatedAt)
                .FirstOrDefaultAsync();
        }
    }
}
