using System.Collections.Generic;
using Siedro.Core.Enums;

namespace Siedro.Core.DTOs
{
    public class PerguntaGeradaDTO
    {
        public string Descricao { get; set; }
        public TipoPergunta Tipo { get; set; }
        public List<string> Alternativas { get; set; }
        public string RespostaSugerida { get; set; }
        public int Pontuacao { get; set; }
    }
}
