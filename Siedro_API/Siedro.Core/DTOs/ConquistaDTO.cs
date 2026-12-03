namespace Siedro.Core.DTOs
{
    public class ConquistaDTO
    {
        public long NivelId { get; set; }
        public long FaseId { get; set; }
        public string NomeNivel { get; set; }
        public string NomeFase { get; set; }
        public string Pergunta { get; set; }
        public decimal Pontuacao { get; set; }
        public DateTime DataConquista { get; set; }
        public string RespostaSugerida { get; set; }
        public string Alternativas { get; set; }
        public string Resposta { get; set; }
        public bool Acertou { get; set; }
    }
}