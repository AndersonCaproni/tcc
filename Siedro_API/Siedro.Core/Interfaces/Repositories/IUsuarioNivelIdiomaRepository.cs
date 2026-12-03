using Siedro.Core.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Repositories
{
    public interface IUsuarioNivelIdiomaRepository : IRepository<UsuarioNivelIdioma>
    {
        Task<UsuarioNivelIdioma> GetByUsuarioAndIdiomaAsync(long usuarioId, long idiomaId);
        Task<List<UsuarioNivelIdioma>> GetByUsuarioAsync(long usuarioId);
    }
}
