using Siedro.Core.Models;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Repositories
{
    public interface ITokenRevogadoRepository : IRepository<TokenRevogado>
    {
        Task<bool> ExistsAsync(string tokenId);
    }
}
