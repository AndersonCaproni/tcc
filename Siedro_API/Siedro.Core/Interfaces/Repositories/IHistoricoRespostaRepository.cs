using Siedro.Core.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Repositories
{
    public interface IHistoricoRespostaRepository : IRepository<HistoricoResposta>
    {
        Task<List<HistoricoResposta>> GetUltimasByUsuarioAndIdiomaAsync(long usuarioId, long idiomaId, int quantidade);
    }
}
