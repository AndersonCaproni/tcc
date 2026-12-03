using Siedro.Core.DTOs;
using Siedro.Core.Models;
using System.Collections.Generic;
using System.Linq;

namespace Siedro.Core.Applications.Mappers
{
    public static class UsuarioMapper
    {
        public static AuthResponseDTO ParaAuthResponse(this Usuario usuario, IEnumerable<UsuarioNivelIdioma> niveisIdiomas, string token,
            IReadOnlyDictionary<long, string> nomesIdiomas, IReadOnlyDictionary<long, string> nomesNiveis)
        {
            return new AuthResponseDTO
            {
                Id = usuario.Id,
                Nome = usuario.Nome,
                Email = usuario.Email,
                Token = token,
                NiveisIdiomas = (niveisIdiomas ?? Enumerable.Empty<UsuarioNivelIdioma>())
                    .Select(n => new NivelIdiomaDTO
                    {
                        IdiomaId = n.IdiomaId,
                        IdiomaNome = nomesIdiomas.TryGetValue(n.IdiomaId, out var idioma) ? idioma : n.Idioma?.Nome,
                        IdiomaCodigoIso = n.Idioma?.CodigoIso,
                        NivelId = n.NivelId,
                        NivelNome = nomesNiveis.TryGetValue(n.NivelId, out var nivel) ? nivel : n.Nivel?.Nome,
                        Pontuacao = n.Pontuacao
                    })
                    .ToList(),
                PontuacaoTotal = usuario.PontuacaoTotal,
                ImagemPerfilUrl = usuario.ImagemPerfil
            };
        }
    }
}
