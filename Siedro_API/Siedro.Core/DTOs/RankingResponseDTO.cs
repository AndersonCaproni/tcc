using System.Collections.Generic;

namespace Siedro.Core.DTOs
{
    public class RankingItemDTO
    {
        public long UsuarioId { get; set; }
        public string NomeUsuario { get; set; }
        public string ImagemPerfil { get; set; }
        public decimal Pontuacao { get; set; }
        public int Posicao { get; set; }
        public bool IsCurrentUser { get; set; }
    }

    public class RankingResponseDTO
    {
        public List<RankingItemDTO> Top { get; set; } = new List<RankingItemDTO>();
        public RankingItemDTO UsuarioLogado { get; set; }
        public int TotalUsuarios { get; set; }
    }
}
