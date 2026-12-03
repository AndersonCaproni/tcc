namespace Siedro.Core.Models.Consultas
{
    public class PontuacaoUsuario
    {
        public long UsuarioId { get; set; }
        public string Nome { get; set; }
        public string ImagemPerfil { get; set; }
        public decimal Pontuacao { get; set; }
    }
}
