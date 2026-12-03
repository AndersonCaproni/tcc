using System;

namespace Siedro.Core.DTOs
{
    public class StatusLimiteIADTO
    {
        public bool PossuiAjudaIA { get; set; }

        public bool LimiteAtingido { get; set; }

        public bool IaDisponivel { get; set; }

        public int PerguntasGeradasHoje { get; set; }
        public int LimiteDiario { get; set; }
        public int Restantes { get; set; }

        public DateTime RenovaEm { get; set; }
    }
}
