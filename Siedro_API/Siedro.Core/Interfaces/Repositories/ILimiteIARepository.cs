using Siedro.Core.Models;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Repositories
{
    public interface ILimiteIARepository : IRepository<LimiteIA>
    {
        Task<LimiteIA> GetByUsuarioAsync(long usuarioId);
    }
}
