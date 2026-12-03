using Siedro.Core.DTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Services
{
    public interface IInteligenciaArtificialService
    {
        bool Disponivel { get; }

        Task<List<PerguntaGeradaDTO>> GerarPerguntasAsync(ContextoGeracaoPerguntasDTO contexto);

        Task<bool?> AvaliarRespostaAbertaAsync(string pergunta, string respostaEsperada, string respostaDada);

        Task<FeedbackFaseDTO> GerarFeedbackFaseAsync(string nomeFase, string idioma, string nivel, IReadOnlyList<RespostaAvaliadaDTO> respostas, string idiomaResposta);

        Task<List<string>> TraduzirAsync(IReadOnlyList<string> textos, string idiomaDestino);
    }
}
