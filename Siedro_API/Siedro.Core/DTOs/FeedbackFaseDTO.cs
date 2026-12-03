using System.Collections.Generic;

namespace Siedro.Core.DTOs
{
    public class FeedbackFaseDTO
    {
        public string FeedbackGeral { get; set; }
        public string PontosFortesTexto { get; set; }
        public string PontosAMelhorar { get; set; }
        public string DicaEstudo { get; set; }
        public List<FeedbackIndividualDTO> FeedbackIndividual { get; set; }
    }
}
