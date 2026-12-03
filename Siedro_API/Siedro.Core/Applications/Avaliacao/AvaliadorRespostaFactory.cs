using Siedro.Core.Enums;
using System;
using System.Collections.Generic;
using System.Linq;

namespace Siedro.Core.Applications.Avaliacao
{
    public interface IAvaliadorRespostaFactory
    {
        IAvaliadorResposta Obter(TipoPergunta tipo);
    }

    public class AvaliadorRespostaFactory : IAvaliadorRespostaFactory
    {
        private readonly Dictionary<TipoPergunta, IAvaliadorResposta> _avaliadores;

        public AvaliadorRespostaFactory(IEnumerable<IAvaliadorResposta> avaliadores)
        {
            _avaliadores = avaliadores.ToDictionary(a => a.Tipo);
        }

        public IAvaliadorResposta Obter(TipoPergunta tipo)
        {
            if (_avaliadores.TryGetValue(tipo, out var avaliador))
                return avaliador;

            if (_avaliadores.TryGetValue(TipoPergunta.MultiplaEscolha, out var padrao))
                return padrao;

            throw new InvalidOperationException($"Nenhum avaliador registrado para o tipo de pergunta {tipo}.");
        }
    }
}
