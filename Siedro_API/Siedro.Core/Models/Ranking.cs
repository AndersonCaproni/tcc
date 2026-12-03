using System;

namespace Siedro.Core.Models
{
    public class Ranking : IAuditavel
    {
        public long Id { get; set; }
        public long UsuarioId { get; set; }
        public long NivelId { get; set; }
        public decimal Pontuacao { get; set; }
        public int Posicao { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        public Usuario Usuario { get; set; }
        public Nivel Nivel { get; set; }
    }
}
