using Microsoft.Extensions.Logging;
using Siedro.Core.Applications.Regras;
using Siedro.Core.Enums;
using Siedro.Core.Interfaces.Services;
using Siedro.Core.Models;
using System.Threading.Tasks;

namespace Siedro.Core.Applications.Avaliacao
{
    public class AvaliadorRespostaAberta : IAvaliadorResposta
    {
        private readonly IInteligenciaArtificialService _ia;
        private readonly ILogger<AvaliadorRespostaAberta> _logger;

        public AvaliadorRespostaAberta(IInteligenciaArtificialService ia, ILogger<AvaliadorRespostaAberta> logger)
        {
            _ia = ia;
            _logger = logger;
        }

        public TipoPergunta Tipo => TipoPergunta.Aberta;

        public async Task<bool> AvaliarAsync(Pergunta pergunta, string respostaDada)
        {
            if (string.IsNullOrWhiteSpace(respostaDada)) return false;

            var veredito = await _ia.AvaliarRespostaAbertaAsync(pergunta.Descricao, pergunta.RespostaSugerida, respostaDada);
            if (veredito.HasValue) return veredito.Value;

            _logger.LogWarning("IA indisponível; pergunta aberta {PerguntaId} corrigida por comparação de texto.", pergunta.Id);
            return ComparadorTexto.Equivalentes(pergunta.RespostaSugerida, respostaDada);
        }
    }
}
