using Siedro.Core.Enums;
using Siedro.Core.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Applications
{
    public interface ITraducaoConteudoApplication
    {
        Task<Dictionary<long, string>> TraduzirAsync(TipoConteudo tipo, IReadOnlyDictionary<long, string> originais, string codigoIdioma = null);

        Task<Dictionary<long, string>> NomesNativosAsync(IEnumerable<Idioma> idiomas);
    }
}
