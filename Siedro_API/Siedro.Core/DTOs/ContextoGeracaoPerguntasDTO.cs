namespace Siedro.Core.DTOs
{
    public class ContextoGeracaoPerguntasDTO
    {
        public string NomeFase { get; set; }
        public string IdiomaEstudado { get; set; }
        public string IdiomaInterface { get; set; }
        public string NomeNivel { get; set; }
        public int FaseOrdem { get; set; }
        public int TotalFasesNivel { get; set; }
        public int NivelOrdem { get; set; }
        public int TotalNiveis { get; set; }
        public int DificuldadeGlobal { get; set; }
        public int Quantidade { get; set; }
        public int QuantidadeAbertas { get; set; }
    }
}
