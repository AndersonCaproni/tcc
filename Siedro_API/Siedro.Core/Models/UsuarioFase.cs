using System;
using Siedro.Core.Enums;

namespace Siedro.Core.Models
{
    public class UsuarioFase : IAuditavel
    {
        public long Id { get; set; }
        public long UsuarioId { get; set; }
        public long FaseId { get; set; }
        public StatusFase Status { get; set; }
        public int Tentativas { get; set; }
        public decimal MelhorPontuacao { get; set; }
        public DateTime? ConcluidaEm { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        public Usuario Usuario { get; set; }
        public Fase Fase { get; set; }
    }
}
