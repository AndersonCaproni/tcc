namespace Siedro.Core.Models
{
    public class UsuarioNivelIdioma : BaseEntity
    {
        public long UsuarioId { get; set; }
        public long IdiomaId { get; set; }
        public long NivelId { get; set; }
        public decimal Pontuacao { get; set; }

        public Usuario Usuario { get; set; }
        public Idioma Idioma { get; set; }
        public Nivel Nivel { get; set; }
    }
}
