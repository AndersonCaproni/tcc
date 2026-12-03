using Siedro.Core.Interfaces.Applications;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Applications
{
    public class ProgressaoNivelApplication : IProgressaoNivelApplication
    {
        private readonly IUsuarioNivelIdiomaRepository _usuarioNivelIdiomaRepository;
        private readonly INivelRepository _nivelRepository;
        private readonly IFaseRepository _faseRepository;

        public ProgressaoNivelApplication(
            IUsuarioNivelIdiomaRepository usuarioNivelIdiomaRepository,
            INivelRepository nivelRepository,
            IFaseRepository faseRepository)
        {
            _usuarioNivelIdiomaRepository = usuarioNivelIdiomaRepository;
            _nivelRepository = nivelRepository;
            _faseRepository = faseRepository;
        }

        public async Task<UsuarioNivelIdioma> ObterOuCriarAsync(long usuarioId, long idiomaId)
        {
            var nivelIdioma = await _usuarioNivelIdiomaRepository.GetByUsuarioAndIdiomaAsync(usuarioId, idiomaId);
            if (nivelIdioma != null) return nivelIdioma;

            var nivelInicial = (await _nivelRepository.GetAllOrderedAsync()).FirstOrDefault()
                ?? throw new InvalidOperationException("Níveis não configurados no sistema.");

            nivelIdioma = new UsuarioNivelIdioma
            {
                UsuarioId = usuarioId,
                IdiomaId = idiomaId,
                NivelId = nivelInicial.Id,
                Nivel = nivelInicial,
                Pontuacao = 0
            };
            await _usuarioNivelIdiomaRepository.AddAsync(nivelIdioma);
            return nivelIdioma;
        }

        public async Task<bool> AdicionarPontuacaoAsync(UsuarioNivelIdioma nivelIdioma, decimal pontos, ISet<long> fasesAprovadas)
        {
            nivelIdioma.Pontuacao += pontos;

            var niveis = await _nivelRepository.GetAllOrderedAsync();
            var fases = await _faseRepository.GetByIdiomaAsync(nivelIdioma.IdiomaId);
            var ordemAtual = niveis.FirstOrDefault(n => n.Id == nivelIdioma.NivelId)?.Ordem ?? 0;

            Nivel alcancado = null;
            foreach (var nivel in niveis.Where(n => n.Ordem > ordemAtual && fases.Any(f => f.NivelId == n.Id)))
            {
                var anterioresAprovadas = fases
                    .Where(f => f.Nivel != null && f.Nivel.Ordem < nivel.Ordem)
                    .All(f => fasesAprovadas.Contains(f.Id));

                if (!anterioresAprovadas || nivelIdioma.Pontuacao < nivel.PontuacaoMinima)
                    break;

                alcancado = nivel;
            }

            if (alcancado == null) return false;

            nivelIdioma.NivelId = alcancado.Id;
            nivelIdioma.Nivel = alcancado;
            return true;
        }
    }
}
