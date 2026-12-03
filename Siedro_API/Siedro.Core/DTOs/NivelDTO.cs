namespace Siedro.Core.DTOs
{
    public class NivelDTO
    {
        public long Id { get; set; }
        public string Nome { get; set; }
        public int Dificuldade { get; set; }
        public int Ordem { get; set; }
        public decimal PontuacaoMinima { get; set; }
        public string CorHex { get; set; }
    }
}
