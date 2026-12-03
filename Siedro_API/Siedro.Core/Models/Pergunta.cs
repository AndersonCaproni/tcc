using System.Collections.Generic;
using Siedro.Core.Enums;

namespace Siedro.Core.Models
{
    public class Pergunta : BaseEntity
    {
        public string Descricao { get; set; }
        public TipoPergunta Tipo { get; set; }
        public string Alternativas { get; set; }
        public string RespostaSugerida { get; set; }
        public int Dificuldade { get; set; }
        public decimal Pontuacao { get; set; }
        public bool GeradaPorIA { get; set; }
        public long FaseId { get; set; }
        public long IdiomaId { get; set; }
        public long? IdiomaPerguntaId { get; set; }

        public Fase Fase { get; set; }
        public Idioma Idioma { get; set; }
        public Idioma IdiomaPergunta { get; set; }
        public ICollection<HistoricoResposta> HistoricosRespostas { get; set; } = new List<HistoricoResposta>();
    }
}