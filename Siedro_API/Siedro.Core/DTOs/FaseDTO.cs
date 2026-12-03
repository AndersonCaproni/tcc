namespace Siedro.Core.DTOs
{
    public class FaseDTO
    {
        public long Id { get; set; }
        public string Nome { get; set; }
        public int Ordem { get; set; }
        public long NivelId { get; set; }
        public long IdiomaId { get; set; }
        public int QtdPerguntas { get; set; }
    }
}
