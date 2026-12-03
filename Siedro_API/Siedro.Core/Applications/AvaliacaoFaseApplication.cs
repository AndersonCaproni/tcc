using Microsoft.Extensions.Logging;
using Siedro.Core.Applications.Avaliacao;
using Siedro.Core.Applications.Regras;
using Siedro.Core.DTOs;
using Siedro.Core.Enums;
using Siedro.Core.Exceptions;
using Siedro.Core.Interfaces.Applications;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Interfaces.Services;
using Siedro.Core.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Applications
{
    public class AvaliacaoFaseApplication : IAvaliacaoFaseApplication
    {
        private readonly IFaseRepository _faseRepository;
        private readonly IPerguntaRepository _perguntaRepository;
        private readonly IHistoricoRespostaRepository _historicoRepository;
        private readonly IUsuarioFaseRepository _usuarioFaseRepository;
        private readonly IUsuarioRepository _usuarioRepository;
        private readonly IAvaliadorRespostaFactory _avaliadores;
        private readonly ILimiteIAApplication _limiteIA;
        private readonly IProgressaoNivelApplication _progressaoNivel;
        private readonly IInteligenciaArtificialService _ia;
        private readonly IUnitOfWork _unitOfWork;
        private readonly ILogger<AvaliacaoFaseApplication> _logger;

        public AvaliacaoFaseApplication(
            IFaseRepository faseRepository,
            IPerguntaRepository perguntaRepository,
            IHistoricoRespostaRepository historicoRepository,
            IUsuarioFaseRepository usuarioFaseRepository,
            IUsuarioRepository usuarioRepository,
            IAvaliadorRespostaFactory avaliadores,
            ILimiteIAApplication limiteIA,
            IProgressaoNivelApplication progressaoNivel,
            IInteligenciaArtificialService ia,
            IUnitOfWork unitOfWork,
            ILogger<AvaliacaoFaseApplication> logger)
        {
            _faseRepository = faseRepository;
            _perguntaRepository = perguntaRepository;
            _historicoRepository = historicoRepository;
            _usuarioFaseRepository = usuarioFaseRepository;
            _usuarioRepository = usuarioRepository;
            _avaliadores = avaliadores;
            _limiteIA = limiteIA;
            _progressaoNivel = progressaoNivel;
            _ia = ia;
            _unitOfWork = unitOfWork;
            _logger = logger;
        }

        public async Task<ResultadoFaseDTO> ResponderFaseAsync(long usuarioId, ResponderFaseCompletoRequestDTO request)
        {
            if (request?.Respostas == null || request.Respostas.Count == 0)
                throw new ValidacaoException("Envie ao menos uma resposta.");

            var fase = await _faseRepository.GetByIdWithIncludesAsync(request.FaseId)
                ?? throw new NaoEncontradoException("Fase não encontrada.");

            var usuario = await _usuarioRepository.GetByIdAsync(usuarioId)
                ?? throw new NaoEncontradoException("Usuário não encontrado.");

            var respostas = await FiltrarRespostasDaFaseAsync(fase.Id, request.Respostas);

            var respostasAvaliadas = new List<RespostaAvaliadaDTO>();
            var historicos = new List<HistoricoResposta>();
            var acertos = 0;
            decimal pontuacaoObtida = 0;
            decimal pontuacaoMaxima = 0;

            foreach (var (pergunta, respostaDada) in respostas)
            {
                var acertou = await _avaliadores.Obter(pergunta.Tipo).AvaliarAsync(pergunta, respostaDada);

                pontuacaoMaxima += pergunta.Pontuacao;
                if (acertou)
                {
                    acertos++;
                    pontuacaoObtida += pergunta.Pontuacao;
                }

                respostasAvaliadas.Add(new RespostaAvaliadaDTO
                {
                    PerguntaId = pergunta.Id,
                    TextoPergunta = pergunta.Descricao,
                    RespostaDada = respostaDada,
                    RespostaCorreta = pergunta.RespostaSugerida,
                    Acertou = acertou
                });

                var historico = new HistoricoResposta
                {
                    UsuarioId = usuarioId,
                    PerguntaId = pergunta.Id,
                    RespostaDada = respostaDada,
                    Correta = acertou,
                    PontuacaoObtida = acertou ? pergunta.Pontuacao : 0
                };
                historicos.Add(historico);
                await _historicoRepository.AddAsync(historico);
            }

            var (feedback, limiteIaAtingido) = await GerarFeedbackAsync(usuarioId, fase, respostasAvaliadas, historicos);

            var aprovado = (decimal)acertos / respostas.Count >= RegrasJogo.PercentualAprovacao;
            var melhorAnterior = await RegistrarTentativaAsync(usuarioId, fase.Id, pontuacaoObtida, aprovado);

            var xpGanho = Math.Max(0, pontuacaoObtida - melhorAnterior);
            usuario.PontuacaoTotal += xpGanho;
            var nivelIdioma = await _progressaoNivel.ObterOuCriarAsync(usuarioId, fase.IdiomaId);
            var aprovadas = await FasesAprovadasAsync(usuarioId, fase.Id, aprovado);
            var subiuNivel = await _progressaoNivel.AdicionarPontuacaoAsync(nivelIdioma, xpGanho, aprovadas);

            await _unitOfWork.SaveChangesAsync();

            return new ResultadoFaseDTO
            {
                Aprovado = aprovado,
                PontuacaoTotal = pontuacaoObtida,
                XpGanho = xpGanho,
                QuantidadeAcertos = acertos,
                QuantidadeErros = respostas.Count - acertos,
                PontuacaoMaxima = (int)pontuacaoMaxima,
                SubiuDeNivel = subiuNivel,
                LimiteIaAtingido = limiteIaAtingido,
                Feedback = feedback,
                Respostas = respostasAvaliadas
            };
        }

        private async Task<List<(Pergunta Pergunta, string RespostaDada)>> FiltrarRespostasDaFaseAsync(
            long faseId, IEnumerable<ResponderPerguntaRequestDTO> respostasEnviadas)
        {
            var unicas = respostasEnviadas
                .Where(r => r != null)
                .GroupBy(r => r.PerguntaId)
                .Select(g => g.First())
                .ToList();

            var perguntas = (await _perguntaRepository.GetByIdsAsync(unicas.Select(r => r.PerguntaId)))
                .Where(p => p.FaseId == faseId)
                .ToDictionary(p => p.Id);

            var validas = unicas
                .Where(r => perguntas.ContainsKey(r.PerguntaId))
                .Select(r => (perguntas[r.PerguntaId], r.RespostaDada))
                .ToList();

            if (validas.Count == 0)
                throw new ValidacaoException("Nenhuma das respostas pertence a esta fase.");

            return validas;
        }

        private async Task<(FeedbackFaseDTO Feedback, bool LimiteAtingido)> GerarFeedbackAsync(
            long usuarioId, Fase fase, List<RespostaAvaliadaDTO> respostasAvaliadas, List<HistoricoResposta> historicos)
        {
            var limite = await _limiteIA.ObterDoDiaAsync(usuarioId);
            var limiteAtingido = _limiteIA.Atingido(limite);
            if (limiteAtingido || !_ia.Disponivel)
                return (null, limiteAtingido);

            try
            {
                var feedback = await _ia.GerarFeedbackFaseAsync(
                    fase.Nome, fase.Idioma?.Nome ?? "Inglês", fase.Nivel?.Nome ?? "Básico", respostasAvaliadas,
                    IdiomasInterface.NomeEmPortugues(IdiomasInterface.Atual));

                foreach (var comentario in feedback?.FeedbackIndividual ?? Enumerable.Empty<FeedbackIndividualDTO>())
                {
                    var historico = historicos.FirstOrDefault(h => h.PerguntaId == comentario.PerguntaId);
                    if (historico != null) historico.FeedbackIA = comentario.Comentario;

                    var resposta = respostasAvaliadas.FirstOrDefault(r => r.PerguntaId == comentario.PerguntaId);
                    if (resposta != null) resposta.Comentario = comentario.Comentario;
                }

                return (feedback, false);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Falha ao gerar o feedback da fase {FaseId}.", fase.Id);
                return (null, false);
            }
        }

        private async Task<HashSet<long>> FasesAprovadasAsync(long usuarioId, long faseId, bool aprovadoAgora)
        {
            var aprovadas = (await _usuarioFaseRepository.GetByUsuarioAsync(usuarioId))
                .Where(uf => uf.Status == StatusFase.Aprovada)
                .Select(uf => uf.FaseId)
                .ToHashSet();
            if (aprovadoAgora) aprovadas.Add(faseId);
            return aprovadas;
        }

        private async Task<decimal> RegistrarTentativaAsync(long usuarioId, long faseId, decimal pontuacao, bool aprovado)
        {
            var agora = DateTime.UtcNow;
            var usuarioFase = await _usuarioFaseRepository.GetByUsuarioAndFaseAsync(usuarioId, faseId);

            if (usuarioFase == null)
            {
                await _usuarioFaseRepository.AddAsync(new UsuarioFase
                {
                    UsuarioId = usuarioId,
                    FaseId = faseId,
                    Tentativas = 1,
                    MelhorPontuacao = pontuacao,
                    Status = aprovado ? StatusFase.Aprovada : StatusFase.Reprovada,
                    ConcluidaEm = aprovado ? agora : null
                });
                return 0;
            }

            var melhorAnterior = usuarioFase.MelhorPontuacao;
            usuarioFase.Tentativas++;
            usuarioFase.MelhorPontuacao = Math.Max(melhorAnterior, pontuacao);

            if (aprovado && usuarioFase.Status != StatusFase.Aprovada)
            {
                usuarioFase.Status = StatusFase.Aprovada;
                usuarioFase.ConcluidaEm = agora;
            }

            return melhorAnterior;
        }
    }
}
