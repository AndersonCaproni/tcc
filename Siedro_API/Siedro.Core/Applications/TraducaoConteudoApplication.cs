using Microsoft.Extensions.Logging;
using Siedro.Core.Applications.Regras;
using Siedro.Core.Enums;
using Siedro.Core.Interfaces.Applications;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Interfaces.Services;
using Siedro.Core.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Applications
{
    public class TraducaoConteudoApplication : ITraducaoConteudoApplication
    {
        private readonly ITraducaoConteudoRepository _repository;
        private readonly IInteligenciaArtificialService _ia;
        private readonly ILogger<TraducaoConteudoApplication> _logger;

        public TraducaoConteudoApplication(
            ITraducaoConteudoRepository repository,
            IInteligenciaArtificialService ia,
            ILogger<TraducaoConteudoApplication> logger)
        {
            _repository = repository;
            _ia = ia;
            _logger = logger;
        }

        public async Task<Dictionary<long, string>> TraduzirAsync(TipoConteudo tipo, IReadOnlyDictionary<long, string> originais, string codigoIdioma = null)
        {
            var codigo = IdiomasInterface.Normalizar(codigoIdioma ?? IdiomasInterface.Atual);
            var resultado = originais.ToDictionary(o => o.Key, o => o.Value);
            if (codigo == IdiomasInterface.Original || resultado.Count == 0)
                return resultado;

            var existentes = await _repository.GetTextosAsync(tipo, resultado.Keys.ToList(), codigo);
            foreach (var (id, texto) in existentes)
                resultado[id] = texto;

            var faltando = originais
                .Where(o => !existentes.ContainsKey(o.Key) && !string.IsNullOrWhiteSpace(o.Value))
                .ToList();

            if (faltando.Count == 0 || !_ia.Disponivel)
                return resultado;

            var traduzidos = await _ia.TraduzirAsync(faltando.Select(f => f.Value).ToList(), IdiomasInterface.NomeEmPortugues(codigo));
            if (traduzidos == null || traduzidos.Count != faltando.Count)
            {
                _logger.LogWarning("IA não traduziu {Quantidade} nome(s) de {Tipo} para {Idioma}; ficam em português.", faltando.Count, tipo, codigo);
                return resultado;
            }

            var novos = new List<TraducaoConteudo>();
            for (var i = 0; i < faltando.Count; i++)
            {
                var texto = traduzidos[i]?.Trim();
                if (string.IsNullOrEmpty(texto) || texto.Length > 200) continue;

                resultado[faltando[i].Key] = texto;
                novos.Add(new TraducaoConteudo
                {
                    Tipo = tipo,
                    ConteudoId = faltando[i].Key,
                    CodigoIdioma = codigo,
                    Texto = texto,
                    GeradaPorIA = true
                });
            }

            await _repository.InserirSeNaoExistirAsync(novos);
            return resultado;
        }

        public async Task<Dictionary<long, string>> NomesNativosAsync(IEnumerable<Idioma> idiomas)
        {
            var nomes = new Dictionary<long, string>();
            foreach (var grupo in idiomas.GroupBy(i => IdiomasInterface.Normalizar(i.CodigoIso)))
            {
                var traduzidos = await TraduzirAsync(TipoConteudo.Idioma, grupo.ToDictionary(i => i.Id, i => i.Nome), grupo.Key);
                foreach (var (id, nome) in traduzidos)
                    nomes[id] = nome;
            }
            return nomes;
        }
    }
}
