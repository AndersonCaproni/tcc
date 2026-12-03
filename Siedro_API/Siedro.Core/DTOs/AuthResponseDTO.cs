using System.Collections.Generic;

namespace Siedro.Core.DTOs
{
    public class AuthResponseDTO
    {
        public long Id { get; set; }
        public string Nome { get; set; }
        public string Email { get; set; }
        public string Token { get; set; }
        public List<NivelIdiomaDTO> NiveisIdiomas { get; set; } = new List<NivelIdiomaDTO>();
        public decimal PontuacaoTotal { get; set; }
        public string ImagemPerfilUrl { get; set; }
    }
}
