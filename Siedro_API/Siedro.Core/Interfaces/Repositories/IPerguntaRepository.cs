using Siedro.Core.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Repositories
{
    public interface IPerguntaRepository : IRepository<Pergunta>
    {
        Task<List<Pergunta>> GetRandomByFaseAsync(long faseId, long? idiomaPerguntaId, int quantidade, IEnumerable<long> excluirIds = null);
        Task<List<Pergunta>> GetByIdsAsync(IEnumerable<long> ids);
    }
}
