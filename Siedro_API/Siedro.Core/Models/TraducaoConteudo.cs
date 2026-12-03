using Siedro.Core.Enums;
using System;

namespace Siedro.Core.Models
{
    public class TraducaoConteudo : IAuditavel
    {
        public long Id { get; set; }
        public TipoConteudo Tipo { get; set; }
        public long ConteudoId { get; set; }

        public string CodigoIdioma { get; set; }

        public string Texto { get; set; }
        public bool GeradaPorIA { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
}
