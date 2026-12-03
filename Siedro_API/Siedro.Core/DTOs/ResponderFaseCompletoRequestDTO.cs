using System.Collections.Generic;

namespace Siedro.Core.DTOs
{
    public class ResponderFaseCompletoRequestDTO
    {
        public long FaseId { get; set; }
        public List<ResponderPerguntaRequestDTO> Respostas { get; set; }
    }
}
