using Siedro.Core.Applications.Mappers;
using Siedro.Core.DTOs;
using Siedro.Core.Enums;
using Siedro.Core.Interfaces.Applications;
using Siedro.Core.Interfaces.Repositories;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Applications
{
    public class IdiomaApplication : IIdiomaApplication
    {
        private readonly IIdiomaRepository _idiomaRepository;
        private readonly ITraducaoConteudoApplication _traducoes;

        public IdiomaApplication(IIdiomaRepository idiomaRepository, ITraducaoConteudoApplication traducoes)
        {
            _idiomaRepository = idiomaRepository;
            _traducoes = traducoes;
        }

        public async Task<List<IdiomaDTO>> ListarAtivosAsync()
        {
            var idiomas = (await _idiomaRepository.GetAtivosAsync()).ToList();
            var nomes = await _traducoes.TraduzirAsync(TipoConteudo.Idioma, idiomas.ToDictionary(i => i.Id, i => i.Nome));
            var nativos = await _traducoes.NomesNativosAsync(idiomas);

            return idiomas.Select(i =>
            {
                var dto = i.ParaDTO();
                dto.Nome = nomes.GetValueOrDefault(i.Id, i.Nome);
                dto.NomeNativo = nativos.GetValueOrDefault(i.Id, i.Nome);
                return dto;
            }).ToList();
        }
    }
}
