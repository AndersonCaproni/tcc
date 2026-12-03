using Microsoft.EntityFrameworkCore;
using Siedro.Core.DataBase;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Repositories
{
    public class ConfirmacaoEmailRepository : Repository<ConfirmacaoEmail>, IConfirmacaoEmailRepository
    {
        public ConfirmacaoEmailRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<ConfirmacaoEmail> GetAtualByUsuarioAsync(long usuarioId)
        {
            return await _dbSet
                .Where(c => c.UsuarioId == usuarioId && c.DeletedAt == null)
                .OrderByDescending(c => c.CreatedAt)
                .ThenByDescending(c => c.Id)
                .FirstOrDefaultAsync();
        }

        public async Task<List<ConfirmacaoEmail>> GetNaoInvalidadosByUsuarioAsync(long usuarioId)
        {
            return await _dbSet
                .Where(c => c.UsuarioId == usuarioId && c.DeletedAt == null)
                .ToListAsync();
        }

        public async Task<int> CountByUsuarioSinceAsync(long usuarioId, DateTime desde)
        {
            return await _dbSet.CountAsync(c => c.UsuarioId == usuarioId && c.CreatedAt >= desde);
        }

        public async Task<DateTime?> GetUltimoEnvioAsync(long usuarioId)
        {
            return await _dbSet
                .Where(c => c.UsuarioId == usuarioId)
                .MaxAsync(c => (DateTime?)c.CreatedAt);
        }
    }
}
