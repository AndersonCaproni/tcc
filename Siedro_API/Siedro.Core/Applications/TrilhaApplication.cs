using Siedro.Core.Applications.Mappers;
using Siedro.Core.Applications.Regras;
using Siedro.Core.DTOs;
using Siedro.Core.Enums;
using Siedro.Core.Exceptions;
using Siedro.Core.Interfaces.Applications;
using Siedro.Core.Interfaces.Repositories;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Applications
{
    public class TrilhaApplication : ITrilhaApplication
    {
        private readonly IUsuarioRepository _usuarioRepository;
        private readonly IIdiomaRepository _idiomaRepository;
        private readonly INivelRepository _nivelRepository;
        private readonly IFaseRepository _faseRepository;
        private readonly IUsuarioFaseRepository _usuarioFaseRepository;
        private readonly IHistoricoRespostaRepository _historicoRepository;
        private readonly IProgressaoNivelApplication _progressaoNivel;
        private readonly ITraducaoConteudoApplication _traducoes;
        private readonly IUnitOfWork _unitOfWork;

        public TrilhaApplication(
            IUsuarioRepository usuarioRepository,
            IIdiomaRepository idiomaRepository,
            INivelRepository nivelRepository,
            IFaseRepository faseRepository,
            IUsuarioFaseRepository usuarioFaseRepository,
            IHistoricoRespostaRepository historicoRepository,
            IProgressaoNivelApplication progressaoNivel,
            ITraducaoConteudoApplication traducoes,
            IUnitOfWork unitOfWork)
        {
            _usuarioRepository = usuarioRepository;
            _idiomaRepository = idiomaRepository;
            _nivelRepository = nivelRepository;
            _faseRepository = faseRepository;
            _usuarioFaseRepository = usuarioFaseRepository;
            _historicoRepository = historicoRepository;
            _progressaoNivel = progressaoNivel;
            _traducoes = traducoes;
            _unitOfWork = unitOfWork;
        }

        public async Task<List<NivelDTO>> ListarNiveisAsync()
        {
            var niveis = await _nivelRepository.GetAllOrderedAsync();
            var nomes = await _traducoes.TraduzirAsync(TipoConteudo.Nivel, niveis.ToDictionary(n => n.Id, n => n.Nome));
            return niveis.Select(n =>
            {
                var dto = n.ParaDTO();
                dto.Nome = nomes.GetValueOrDefault(n.Id, n.Nome);
                return dto;
            }).ToList();
        }

        public async Task<List<FaseDTO>> ListarFasesAsync(long nivelId, long idiomaId)
        {
            var fases = await _faseRepository.GetByNivelAndIdiomaAsync(nivelId, idiomaId);
            var nomes = await _traducoes.TraduzirAsync(TipoConteudo.Fase, fases.ToDictionary(f => f.Id, f => f.Nome));
            return fases.Select(f =>
            {
                var dto = f.ParaDTO();
                dto.Nome = nomes.GetValueOrDefault(f.Id, f.Nome);
                return dto;
            }).ToList();
        }

        public async Task<DashboardIdiomaDTO> ObterDashboardAsync(long usuarioId, string idiomaCodigoIso)
        {
            var idioma = await _idiomaRepository.GetByCodigoIsoAsync(idiomaCodigoIso)
                ?? throw new NaoEncontradoException("Idioma '{0}' não encontrado.", idiomaCodigoIso);

            var usuario = await _usuarioRepository.GetByIdAsync(usuarioId)
                ?? throw new NaoEncontradoException("Usuário não encontrado.");

            var nivelIdioma = await _progressaoNivel.ObterOuCriarAsync(usuarioId, idioma.Id);
            await _unitOfWork.SaveChangesAsync();
            var nivelUsuario = nivelIdioma.Nivel ?? await _nivelRepository.GetByIdAsync(nivelIdioma.NivelId);

            var fases = await _faseRepository.GetByIdiomaAsync(idioma.Id);
            var progressoPorFase = await ObterProgressoPorFaseAsync(usuarioId);
            var ultimasRespostas = await _historicoRepository.GetUltimasByUsuarioAndIdiomaAsync(
                usuarioId, idioma.Id, RegrasJogo.QuantidadeConquistasDashboard);

            var nomesFases = await _traducoes.TraduzirAsync(TipoConteudo.Fase,
                fases.Select(f => (f.Id, f.Nome))
                    .Concat(ultimasRespostas.Where(h => h.Pergunta?.Fase != null).Select(h => (h.Pergunta.Fase.Id, h.Pergunta.Fase.Nome)))
                    .GroupBy(x => x.Item1).ToDictionary(g => g.Key, g => g.First().Item2));
            var nomesNiveis = await _traducoes.TraduzirAsync(TipoConteudo.Nivel,
                (await _nivelRepository.GetAllOrderedAsync()).ToDictionary(n => n.Id, n => n.Nome));

            var roadmap = new List<FaseRoadmapDTO>();
            var encontrouAtiva = false;
            var fasesAprovadas = 0;
            decimal xpIdioma = 0;

            for (var i = 0; i < fases.Count; i++)
            {
                var fase = fases[i];
                progressoPorFase.TryGetValue(fase.Id, out var usuarioFase);

                string status;
                if (usuarioFase?.Status == StatusFase.Aprovada)
                {
                    status = "done";
                    fasesAprovadas++;
                    xpIdioma += usuarioFase.MelhorPontuacao;
                }
                else if (!encontrouAtiva)
                {
                    status = "active";
                    encontrouAtiva = true;
                    xpIdioma += usuarioFase?.MelhorPontuacao ?? 0;
                }
                else
                {
                    status = "locked";
                }

                roadmap.Add(new FaseRoadmapDTO
                {
                    Id = fase.Id,
                    Title = nomesFases.GetValueOrDefault(fase.Id, fase.Nome),
                    Level = fase.Nivel?.Ordem ?? 1,
                    Ordem = fase.Ordem,
                    Status = status,
                    Type = (i + 1) % 5 == 0 ? "star" : "play",
                    MelhorPontuacao = usuarioFase?.MelhorPontuacao ?? 0,
                    PontuacaoMaxima = RegrasJogo.PontuacaoMaximaDaFase(fase.QtdPerguntas, fase.Nivel?.Dificuldade ?? 1)
                });
            }

            return new DashboardIdiomaDTO
            {
                NivelId = nivelUsuario?.Id ?? 0,
                NivelAtual = nivelUsuario?.Ordem ?? 1,
                NivelNome = nivelUsuario == null ? null : nomesNiveis.GetValueOrDefault(nivelUsuario.Id, nivelUsuario.Nome),
                XpTotal = usuario.PontuacaoTotal,
                XpIdioma = xpIdioma,
                Progresso = fases.Count > 0 ? (int)Math.Round((double)fasesAprovadas / fases.Count * 100) : 0,
                Roadmap = roadmap,
                Conquistas = ultimasRespostas.Select(h => h.ParaConquistaDTO(nomesFases, nomesNiveis)).ToList()
            };
        }

        private async Task<Dictionary<long, Models.UsuarioFase>> ObterProgressoPorFaseAsync(long usuarioId)
        {
            return (await _usuarioFaseRepository.GetByUsuarioAsync(usuarioId))
                .GroupBy(uf => uf.FaseId)
                .ToDictionary(g => g.Key, g => g.First());
        }

        public async Task<List<FaseProgressoDTO>> ObterProgressoAsync(long usuarioId)
        {
            var progressoPorFase = await ObterProgressoPorFaseAsync(usuarioId);
            var fases = (await _faseRepository.GetAllAsync()).ToList();
            var nomes = await _traducoes.TraduzirAsync(TipoConteudo.Fase, fases.ToDictionary(f => f.Id, f => f.Nome));

            return fases.Select(f =>
            {
                progressoPorFase.TryGetValue(f.Id, out var usuarioFase);
                return new FaseProgressoDTO
                {
                    FaseId = f.Id,
                    NomeFase = nomes.GetValueOrDefault(f.Id, f.Nome),
                    Status = usuarioFase?.Status ?? StatusFase.NaoIniciada,
                    MelhorPontuacao = usuarioFase?.MelhorPontuacao ?? 0,
                    ConcluidaEm = usuarioFase?.ConcluidaEm
                };
            }).ToList();
        }
    }
}
