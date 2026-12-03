using Siedro.Core.Applications.Mappers;
using Siedro.Core.Applications.Regras;
using Siedro.Core.DTOs;
using Siedro.Core.Interfaces.Applications;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models.Consultas;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Applications
{
    public class RankingApplication : IRankingApplication
    {
        private readonly IRankingRepository _rankingRepository;
        private readonly IFaseRepository _faseRepository;
        private readonly IUsuarioRepository _usuarioRepository;

        public RankingApplication(
            IRankingRepository rankingRepository,
            IFaseRepository faseRepository,
            IUsuarioRepository usuarioRepository)
        {
            _rankingRepository = rankingRepository;
            _faseRepository = faseRepository;
            _usuarioRepository = usuarioRepository;
        }

        public async Task<RankingResponseDTO> ObterRankingGlobalAsync(long usuarioId)
        {
            var total = await _rankingRepository.CountUsuariosAsync();
            var top = await _rankingRepository.GetTopGlobalAsync(RegrasJogo.TamanhoRanking);
            var resposta = MontarResposta(top, usuarioId, total);

            if (!resposta.Top.Any(r => r.IsCurrentUser))
            {
                var usuario = await _usuarioRepository.GetByIdAsync(usuarioId);
                if (usuario != null)
                {
                    var posicao = await _rankingRepository.CountComPontuacaoGlobalMaiorAsync(usuario.PontuacaoTotal) + 1;
                    resposta.UsuarioLogado = new PontuacaoUsuario
                    {
                        UsuarioId = usuario.Id,
                        Nome = usuario.Nome,
                        ImagemPerfil = usuario.ImagemPerfil,
                        Pontuacao = usuario.PontuacaoTotal
                    }.ParaRankingItem(posicao, usuarioId);
                }
            }

            return resposta;
        }

        public async Task<RankingResponseDTO> ObterRankingPorIdiomaAsync(long usuarioId, string idiomaCodigoIso)
        {
            var faseIds = await _faseRepository.GetIdsByIdiomaCodigoAsync(idiomaCodigoIso);
            return await MontarRankingPorFasesAsync(usuarioId, faseIds);
        }

        public async Task<RankingResponseDTO> ObterRankingPorNivelAsync(long usuarioId, long nivelId, string idiomaCodigoIso)
        {
            var faseIds = await _faseRepository.GetIdsByIdiomaCodigoAsync(idiomaCodigoIso, nivelId);
            return await MontarRankingPorFasesAsync(usuarioId, faseIds);
        }

        private async Task<RankingResponseDTO> MontarRankingPorFasesAsync(long usuarioId, List<long> faseIds)
        {
            if (faseIds.Count == 0)
                return new RankingResponseDTO { Top = new List<RankingItemDTO>(), TotalUsuarios = 0 };

            var total = await _rankingRepository.CountUsuariosPorFasesAsync(faseIds);
            var top = await _rankingRepository.GetTopPorFasesAsync(faseIds, RegrasJogo.TamanhoRanking);
            var resposta = MontarResposta(top, usuarioId, total);

            if (resposta.Top.Any(r => r.IsCurrentUser))
                return resposta;

            var usuario = await _usuarioRepository.GetByIdAsync(usuarioId);
            if (usuario == null)
                return resposta;

            var pontos = await _rankingRepository.GetPontuacaoUsuarioPorFasesAsync(usuarioId, faseIds);

            var posicao = pontos > 0
                ? await _rankingRepository.CountComPontuacaoMaiorPorFasesAsync(faseIds, pontos) + 1
                : total + 1;

            resposta.UsuarioLogado = new PontuacaoUsuario
            {
                UsuarioId = usuario.Id,
                Nome = usuario.Nome,
                ImagemPerfil = usuario.ImagemPerfil,
                Pontuacao = pontos
            }.ParaRankingItem(posicao, usuarioId);

            return resposta;
        }

        private static RankingResponseDTO MontarResposta(List<PontuacaoUsuario> top, long usuarioId, int total)
        {
            return new RankingResponseDTO
            {
                Top = top.Select((p, indice) => p.ParaRankingItem(indice + 1, usuarioId)).ToList(),
                UsuarioLogado = null,
                TotalUsuarios = total
            };
        }
    }
}
