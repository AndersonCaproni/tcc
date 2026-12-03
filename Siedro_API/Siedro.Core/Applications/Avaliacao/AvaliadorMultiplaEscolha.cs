using Siedro.Core.Applications.Regras;
using Siedro.Core.Enums;
using Siedro.Core.Models;
using System.Threading.Tasks;

namespace Siedro.Core.Applications.Avaliacao
{
    public class AvaliadorMultiplaEscolha : IAvaliadorResposta
    {
        public TipoPergunta Tipo => TipoPergunta.MultiplaEscolha;

        public Task<bool> AvaliarAsync(Pergunta pergunta, string respostaDada)
        {
            return Task.FromResult(ComparadorTexto.Iguais(pergunta.RespostaSugerida, respostaDada));
        }
    }
}
