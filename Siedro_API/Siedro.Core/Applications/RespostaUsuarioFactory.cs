using Siedro.Core.Applications.Mappers;
using Siedro.Core.DTOs;
using Siedro.Core.Enums;
using Siedro.Core.Interfaces.Applications;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Applications
{
    public class RespostaUsuarioFactory : IRespostaUsuarioFactory
    {
        private readonly IUsuarioNivelIdiomaRepository _usuarioNivelIdiomaRepository;
        private readonly ITraducaoConteudoApplication _traducoes;

        public RespostaUsuarioFactory(
            IUsuarioNivelIdiomaRepository usuarioNivelIdiomaRepository,
            ITraducaoConteudoApplication traducoes)
        {
            _usuarioNivelIdiomaRepository = usuarioNivelIdiomaRepository;
            _traducoes = traducoes;
        }

        public async Task<AuthResponseDTO> CriarAsync(Usuario usuario, string token)
        {
            var niveis = await _usuarioNivelIdiomaRepository.GetByUsuarioAsync(usuario.Id);

            var nomesIdiomas = await _traducoes.TraduzirAsync(TipoConteudo.Idioma,
                niveis.Where(n => n.Idioma != null).GroupBy(n => n.IdiomaId).ToDictionary(g => g.Key, g => g.First().Idioma.Nome));
            var nomesNiveis = await _traducoes.TraduzirAsync(TipoConteudo.Nivel,
                niveis.Where(n => n.Nivel != null).GroupBy(n => n.NivelId).ToDictionary(g => g.Key, g => g.First().Nivel.Nome));

            return usuario.ParaAuthResponse(niveis, token, nomesIdiomas, nomesNiveis);
        }
    }
}
