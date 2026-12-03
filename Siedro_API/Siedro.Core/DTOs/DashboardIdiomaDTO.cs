using System.Collections.Generic;

namespace Siedro.Core.DTOs
{
    public class DashboardIdiomaDTO
    {
        public long NivelId { get; set; }
        public int NivelAtual { get; set; }
        public string NivelNome { get; set; }
        public decimal XpTotal { get; set; }
        public decimal XpIdioma { get; set; }
        public int Progresso { get; set; }
        public List<FaseRoadmapDTO> Roadmap { get; set; } = new List<FaseRoadmapDTO>();
        public List<ConquistaDTO> Conquistas { get; set; }
    }
}
