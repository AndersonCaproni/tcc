using Siedro.Core.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Repositories
{
    public interface INivelRepository : IRepository<Nivel>
    {
        Task<List<Nivel>> GetAllOrderedAsync();
    }
}
