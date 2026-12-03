using Siedro.Core.Enums;
using Siedro.Core.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Repositories
{
    public interface ITraducaoConteudoRepository
    {
        Task<Dictionary<long, string>> GetTextosAsync(TipoConteudo tipo, IReadOnlyCollection<long> conteudoIds, string codigoIdioma);

        Task InserirSeNaoExistirAsync(IEnumerable<TraducaoConteudo> traducoes);
    }
}
