using Siedro.Core.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Repositories
{
    public interface IUsuarioFaseRepository : IRepository<UsuarioFase>
    {
        Task<List<UsuarioFase>> GetByUsuarioAsync(long usuarioId);
        Task<UsuarioFase> GetByUsuarioAndFaseAsync(long usuarioId, long faseId);
    }
}
