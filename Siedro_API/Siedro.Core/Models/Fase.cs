using System.Collections.Generic;

namespace Siedro.Core.Models
{
    public class Fase : BaseEntity
    {
        public string Nome { get; set; }
        public int Ordem { get; set; }
        public long NivelId { get; set; }
        public long IdiomaId { get; set; }
        public int QtdPerguntas { get; set; }

        public Nivel Nivel { get; set; }
        public Idioma Idioma { get; set; }
        public ICollection<Pergunta> Perguntas { get; set; } = new List<Pergunta>();
        public ICollection<UsuarioFase> UsuariosFases { get; set; } = new List<UsuarioFase>();
    }
}
