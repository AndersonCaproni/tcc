using Microsoft.Extensions.Logging;
using Siedro.Core.Applications.Mappers;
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
    public class PerguntaApplication : IPerguntaApplication
    {
        private readonly IFaseRepository _faseRepository;
        private readonly IIdiomaRepository _idiomaRepository;
        private readonly INivelRepository _nivelRepository;
        private readonly IPerguntaRepository _perguntaRepository;
        private readonly ILimiteIAApplication _limiteIA;
        private readonly IInteligenciaArtificialService _ia;
        private readonly IUnitOfWork _unitOfWork;
        private readonly ILogger<PerguntaApplication> _logger;

        public PerguntaApplication(
            IFaseRepository faseRepository,
            IIdiomaRepository idiomaRepository,
            INivelRepository nivelRepository,
            IPerguntaRepository perguntaRepository,
            ILimiteIAApplication limiteIA,
            IInteligenciaArtificialService ia,
            IUnitOfWork unitOfWork,
            ILogger<PerguntaApplication> logger)
        {
            _faseRepository = faseRepository;
            _idiomaRepository = idiomaRepository;
            _nivelRepository = nivelRepository;
            _perguntaRepository = perguntaRepository;
            _limiteIA = limiteIA;
            _ia = ia;
            _unitOfWork = unitOfWork;
            _logger = logger;
        }

        public async Task<PerguntasFaseResponseDTO> ObterPerguntasDaFaseAsync(long usuarioId, long faseId, long? idiomaPerguntaId)
        {
            var fase = await _faseRepository.GetByIdWithIncludesAsync(faseId)
                ?? throw new NaoEncontradoException("Fase não encontrada.");

            var idiomaPergunta = (idiomaPerguntaId.HasValue
                    ? await _idiomaRepository.GetByIdAsync(idiomaPerguntaId.Value)
                    : await _idiomaRepository.GetByCodigoIsoAsync(IdiomasInterface.Atual))
                ?? throw new ValidacaoException("Idioma das perguntas inválido.");

            var quantidade = RegrasJogo.PerguntasDaFase(fase.QtdPerguntas);

            var limite = await _limiteIA.ObterDoDiaAsync(usuarioId);
            var limiteAtingido = _limiteIA.Atingido(limite);

            var perguntas = new List<Pergunta>();
            if (!limiteAtingido && _ia.Disponivel)
            {
                perguntas = await GerarComIAAsync(fase, idiomaPergunta, quantidade);
                _limiteIA.Registrar(limite, perguntas.Count);
            }

            if (perguntas.Count < quantidade)
            {
                var doBanco = await _perguntaRepository.GetRandomByFaseAsync(faseId, idiomaPergunta.Id, quantidade - perguntas.Count);
                perguntas.AddRange(doBanco);
            }

            if (perguntas.Count < quantidade)
            {
                var outras = await _perguntaRepository.GetRandomByFaseAsync(faseId, null, quantidade - perguntas.Count, perguntas.Select(p => p.Id));
                perguntas.AddRange(outras);
            }

            await _unitOfWork.SaveChangesAsync();

            return new PerguntasFaseResponseDTO
            {
                Perguntas = perguntas.Select(p => p.ParaDTO()).ToList(),
                LimiteIaAtingido = limiteAtingido
            };
        }

        private async Task<List<Pergunta>> GerarComIAAsync(Fase fase, Idioma idiomaPergunta, int quantidade)
        {
            var niveis = await _nivelRepository.GetAllOrderedAsync();
            var nivelOrdem = niveis.FindIndex(n => n.Id == fase.NivelId) + 1;
            if (nivelOrdem <= 0) nivelOrdem = fase.Nivel?.Ordem ?? 1;
            var totalFasesNivel = await _faseRepository.CountByNivelAndIdiomaAsync(fase.NivelId, fase.IdiomaId);

            var contexto = new ContextoGeracaoPerguntasDTO
            {
                NomeFase = fase.Nome,
                IdiomaEstudado = fase.Idioma?.Nome ?? "Inglês",
                IdiomaInterface = idiomaPergunta.Nome,
                NomeNivel = fase.Nivel?.Nome ?? "Básico",
                FaseOrdem = fase.Ordem,
                TotalFasesNivel = totalFasesNivel,
                NivelOrdem = nivelOrdem,
                TotalNiveis = niveis.Count,
                DificuldadeGlobal = CalculadoraDificuldade.DificuldadeGlobal(fase.Ordem, totalFasesNivel, nivelOrdem, niveis.Count),
                Quantidade = quantidade,
                QuantidadeAbertas = CalculadoraDificuldade.QuantidadeAbertas(nivelOrdem, quantidade)
            };

            var geradas = await _ia.GerarPerguntasAsync(contexto);
            var validas = geradas.Where(EhValida).Take(quantidade).ToList();
            if (validas.Count < geradas.Count)
                _logger.LogWarning("IA devolveu {Total} pergunta(s) para a fase {FaseId}; {Validas} aproveitada(s).", geradas.Count, fase.Id, validas.Count);

            var dificuldade = fase.Nivel?.Dificuldade ?? 1;
            var perguntas = validas.Select(dto => new Pergunta
            {
                Descricao = dto.Descricao.Trim(),
                Tipo = dto.Tipo,
                Alternativas = dto.Tipo == TipoPergunta.MultiplaEscolha ? PerguntaMapper.SerializarAlternativas(dto.Alternativas) : null,
                RespostaSugerida = dto.RespostaSugerida.Trim(),
                Dificuldade = dificuldade,
                Pontuacao = dificuldade * RegrasJogo.PontosPorDificuldade,
                GeradaPorIA = true,
                FaseId = fase.Id,
                IdiomaId = fase.IdiomaId,
                IdiomaPerguntaId = idiomaPergunta.Id
            }).ToList();

            foreach (var pergunta in perguntas)
                await _perguntaRepository.AddAsync(pergunta);

            return perguntas;
        }

        private static bool EhValida(PerguntaGeradaDTO dto)
        {
            if (dto == null || string.IsNullOrWhiteSpace(dto.Descricao) || string.IsNullOrWhiteSpace(dto.RespostaSugerida))
                return false;

            return dto.Tipo switch
            {
                TipoPergunta.Aberta => true,
                TipoPergunta.MultiplaEscolha =>
                    dto.Alternativas is { Count: >= 2 } &&
                    dto.Alternativas.Any(a => ComparadorTexto.Iguais(a, dto.RespostaSugerida)),
                _ => false
            };
        }
    }
}
