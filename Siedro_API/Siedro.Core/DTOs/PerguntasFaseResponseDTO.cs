using System.Collections.Generic;

namespace Siedro.Core.DTOs
{
    public class PerguntasFaseResponseDTO
    {
        public IEnumerable<PerguntaDTO> Perguntas { get; set; }
        public bool LimiteIaAtingido { get; set; }
    }
}
