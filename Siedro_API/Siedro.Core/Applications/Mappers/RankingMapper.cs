using Siedro.Core.DTOs;
using Siedro.Core.Models.Consultas;

namespace Siedro.Core.Applications.Mappers
{
    public static class RankingMapper
    {
        public static RankingItemDTO ParaRankingItem(this PontuacaoUsuario pontuacao, int posicao, long usuarioLogadoId) => new RankingItemDTO
        {
            UsuarioId = pontuacao.UsuarioId,
            NomeUsuario = pontuacao.Nome,
            ImagemPerfil = pontuacao.ImagemPerfil,
            Pontuacao = pontuacao.Pontuacao,
            Posicao = posicao,
            IsCurrentUser = pontuacao.UsuarioId == usuarioLogadoId
        };
    }
}
