using Siedro.Core.Enums;
using System;

namespace Siedro.Core.DTOs
{
    public class FaseProgressoDTO
    {
        public long FaseId { get; set; }
        public string NomeFase { get; set; }
        public StatusFase Status { get; set; }
        public decimal MelhorPontuacao { get; set; }
        public DateTime? ConcluidaEm { get; set; }
    }
}
