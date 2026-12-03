namespace Siedro.Core.DTOs
{
    public class FaseRoadmapDTO
    {
        public long Id { get; set; }
        public string Title { get; set; }
        public int Level { get; set; }
        public int Ordem { get; set; }
        public string Status { get; set; }
        public string Type { get; set; }
        public decimal MelhorPontuacao { get; set; }

        public int PontuacaoMaxima { get; set; }
    }
}
