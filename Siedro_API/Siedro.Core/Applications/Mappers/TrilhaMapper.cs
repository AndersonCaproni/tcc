using Siedro.Core.DTOs;
using Siedro.Core.Models;

namespace Siedro.Core.Applications.Mappers
{
    public static class TrilhaMapper
    {
        public static IdiomaDTO ParaDTO(this Idioma idioma) => new IdiomaDTO
        {
            Id = idioma.Id,
            Nome = idioma.Nome,
            CodigoIso = idioma.CodigoIso,
            UrlBandeira = idioma.UrlBandeira,
            CorHex = idioma.CorHex
        };

        public static NivelDTO ParaDTO(this Nivel nivel) => new NivelDTO
        {
            Id = nivel.Id,
            Nome = nivel.Nome,
            Dificuldade = nivel.Dificuldade,
            Ordem = nivel.Ordem,
            PontuacaoMinima = nivel.PontuacaoMinima,
            CorHex = nivel.CorHex
        };

        public static FaseDTO ParaDTO(this Fase fase) => new FaseDTO
        {
            Id = fase.Id,
            Nome = fase.Nome,
            Ordem = fase.Ordem,
            NivelId = fase.NivelId,
            IdiomaId = fase.IdiomaId,
            QtdPerguntas = fase.QtdPerguntas
        };
    }
}
