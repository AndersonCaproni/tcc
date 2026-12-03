using Siedro.Core.Enums;
using System.Collections.Generic;

namespace Siedro.Core.DTOs
{
    public class PerguntaDTO
    {
        public long Id { get; set; }
        public string Descricao { get; set; }
        public TipoPergunta Tipo { get; set; }
        public List<string> Alternativas { get; set; }
        public int Dificuldade { get; set; }
        public decimal Pontuacao { get; set; }
    }
}
