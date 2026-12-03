using Siedro.Core.Enums;
using Siedro.Core.Models;
using System.Threading.Tasks;

namespace Siedro.Core.Applications.Avaliacao
{
    public interface IAvaliadorResposta
    {
        TipoPergunta Tipo { get; }
        Task<bool> AvaliarAsync(Pergunta pergunta, string respostaDada);
    }
}
