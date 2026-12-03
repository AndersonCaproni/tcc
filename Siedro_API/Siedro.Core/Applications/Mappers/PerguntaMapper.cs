using Siedro.Core.DTOs;
using Siedro.Core.Models;
using System.Collections.Generic;
using System.Text.Json;

namespace Siedro.Core.Applications.Mappers
{
    public static class PerguntaMapper
    {
        public static PerguntaDTO ParaDTO(this Pergunta pergunta) => new PerguntaDTO
        {
            Id = pergunta.Id,
            Descricao = pergunta.Descricao,
            Tipo = pergunta.Tipo,
            Dificuldade = pergunta.Dificuldade,
            Pontuacao = pergunta.Pontuacao,
            Alternativas = DesserializarAlternativas(pergunta.Alternativas)
        };

        public static string SerializarAlternativas(List<string> alternativas) =>
            alternativas is { Count: > 0 } ? JsonSerializer.Serialize(alternativas) : null;

        public static List<string> DesserializarAlternativas(string json)
        {
            if (string.IsNullOrWhiteSpace(json)) return null;
            try
            {
                return JsonSerializer.Deserialize<List<string>>(json);
            }
            catch (JsonException)
            {
                return null;
            }
        }

        public static ConquistaDTO ParaConquistaDTO(this HistoricoResposta historico,
            IReadOnlyDictionary<long, string> nomesFases, IReadOnlyDictionary<long, string> nomesNiveis) => new ConquistaDTO
        {
            NivelId = historico.Pergunta?.Fase?.NivelId ?? 0,
            FaseId = historico.Pergunta?.FaseId ?? 0,
            NomeNivel = Nome(nomesNiveis, historico.Pergunta?.Fase?.NivelId, historico.Pergunta?.Fase?.Nivel?.Nome),
            NomeFase = Nome(nomesFases, historico.Pergunta?.FaseId, historico.Pergunta?.Fase?.Nome),
            Pontuacao = historico.PontuacaoObtida,
            DataConquista = historico.CreatedAt,
            Pergunta = historico.Pergunta?.Descricao,
            RespostaSugerida = historico.Pergunta?.RespostaSugerida,
            Alternativas = historico.Pergunta?.Alternativas,
            Resposta = historico.RespostaDada,
            Acertou = historico.Correta
        };

        private static string Nome(IReadOnlyDictionary<long, string> nomes, long? id, string original) =>
            id.HasValue && nomes != null && nomes.TryGetValue(id.Value, out var nome) ? nome : original;
    }
}
