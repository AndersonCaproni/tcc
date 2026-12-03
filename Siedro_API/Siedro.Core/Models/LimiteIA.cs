using System;

namespace Siedro.Core.Models
{
    public class LimiteIA : IAuditavel
    {
        public long Id { get; set; }
        public long UsuarioId { get; set; }
        public int PerguntasGeradasHoje { get; set; }
        public DateTime UltimaResetagem { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        public Usuario Usuario { get; set; }
    }
}
