using Siedro.Core.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Repositories
{
    public interface IIdiomaRepository : IRepository<Idioma>
    {
        Task<Idioma> GetByCodigoIsoAsync(string codigoIso);
        Task<IEnumerable<Idioma>> GetAtivosAsync();
    }
}
