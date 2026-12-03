using System.Threading;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Repositories
{
    public interface IUnitOfWork
    {
        Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    }
}
