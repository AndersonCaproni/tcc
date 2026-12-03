using System.Collections.Generic;

namespace Siedro.Core.Models
{
    public class Idioma : BaseEntity
    {
        public string Nome { get; set; }
        public string CodigoIso { get; set; }
        public string UrlBandeira { get; set; }
        public string CorHex { get; set; }
        public bool Ativo { get; set; }

        public ICollection<Fase> Fases { get; set; } = new List<Fase>();
        public ICollection<Pergunta> Perguntas { get; set; } = new List<Pergunta>();
        public ICollection<Pergunta> IdiomaPergunta { get; set; } = new List<Pergunta>();
        public ICollection<UsuarioNivelIdioma> UsuarioNiveisIdiomas { get; set; } = new List<UsuarioNivelIdioma>();
    }
}