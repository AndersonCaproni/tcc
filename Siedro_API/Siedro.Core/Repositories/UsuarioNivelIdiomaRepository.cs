using Microsoft.EntityFrameworkCore;
using Siedro.Core.DataBase;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Repositories
{
    public class UsuarioNivelIdiomaRepository : Repository<UsuarioNivelIdioma>, IUsuarioNivelIdiomaRepository
    {
        public UsuarioNivelIdiomaRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<UsuarioNivelIdioma> GetByUsuarioAndIdiomaAsync(long usuarioId, long idiomaId)
        {
            return await _dbSet
                .Include(uni => uni.Nivel)
                .Include(uni => uni.Idioma)
                .FirstOrDefaultAsync(uni => uni.UsuarioId == usuarioId && uni.IdiomaId == idiomaId);
        }

        public async Task<List<UsuarioNivelIdioma>> GetByUsuarioAsync(long usuarioId)
        {
            return await _dbSet
                .Include(uni => uni.Nivel)
                .Include(uni => uni.Idioma)
                .Where(uni => uni.UsuarioId == usuarioId)
                .ToListAsync();
        }
    }
}
