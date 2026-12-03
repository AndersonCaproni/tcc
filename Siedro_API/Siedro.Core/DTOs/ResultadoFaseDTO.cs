#nullable enable
using System.Collections.Generic;

namespace Siedro.Core.DTOs
{
    public class ResultadoFaseDTO
    {
        public bool Aprovado { get; set; }
        public decimal PontuacaoTotal { get; set; }
        public decimal XpGanho { get; set; }
        public int QuantidadeAcertos { get; set; }
        public int QuantidadeErros { get; set; }
        public int PontuacaoMaxima { get; set; }
        public bool SubiuDeNivel { get; set; }
        public bool LimiteIaAtingido { get; set; }
        public FeedbackFaseDTO? Feedback { get; set; }
        public List<RespostaAvaliadaDTO> Respostas { get; set; } = new List<RespostaAvaliadaDTO>();
    }
}
