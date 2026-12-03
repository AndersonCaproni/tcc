namespace Siedro.Core.DTOs
{
    public class RespostaAvaliadaDTO
    {
        public long PerguntaId { get; set; }
        public string TextoPergunta { get; set; }
        public string RespostaDada { get; set; }
        public string RespostaCorreta { get; set; }
        public bool Acertou { get; set; }
        public string Comentario { get; set; }
    }
}
