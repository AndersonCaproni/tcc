using Siedro.Core.Applications.Regras;
using Siedro.Core.DTOs;
using Siedro.Core.Interfaces.Applications;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Interfaces.Services;
using Siedro.Core.Models;
using System;
using System.Threading.Tasks;

namespace Siedro.Core.Applications
{
    public class LimiteIAApplication : ILimiteIAApplication
    {
        private readonly ILimiteIARepository _limiteRepository;
        private readonly IInteligenciaArtificialService _ia;

        public LimiteIAApplication(ILimiteIARepository limiteRepository, IInteligenciaArtificialService ia)
        {
            _limiteRepository = limiteRepository;
            _ia = ia;
        }

        public async Task<LimiteIA> ObterDoDiaAsync(long usuarioId)
        {
            var hoje = DiaCotaIA.Hoje();
            var limite = await _limiteRepository.GetByUsuarioAsync(usuarioId);

            if (limite == null)
            {
                limite = new LimiteIA { UsuarioId = usuarioId, PerguntasGeradasHoje = 0, UltimaResetagem = hoje };
                await _limiteRepository.AddAsync(limite);
            }
            else if (limite.UltimaResetagem.Date < hoje)
            {
                limite.PerguntasGeradasHoje = 0;
                limite.UltimaResetagem = hoje;
            }

            return limite;
        }

        public bool Atingido(LimiteIA limite)
        {
            return limite.PerguntasGeradasHoje >= RegrasJogo.LimiteDiarioPerguntasIA;
        }

        public async Task<StatusLimiteIADTO> ObterStatusAsync(long usuarioId)
        {
            var hoje = DiaCotaIA.Hoje();
            var limite = await _limiteRepository.GetByUsuarioAsync(usuarioId);

            var usadas = limite != null && limite.UltimaResetagem.Date >= hoje ? limite.PerguntasGeradasHoje : 0;
            var limiteDiario = RegrasJogo.LimiteDiarioPerguntasIA;
            var atingido = usadas >= limiteDiario;
            var iaDisponivel = _ia.Disponivel;

            return new StatusLimiteIADTO
            {
                PossuiAjudaIA = !atingido && iaDisponivel,
                LimiteAtingido = atingido,
                IaDisponivel = iaDisponivel,
                PerguntasGeradasHoje = usadas,
                LimiteDiario = limiteDiario,
                Restantes = Math.Max(0, limiteDiario - usadas),
                RenovaEm = DiaCotaIA.ProximaRenovacaoUtc()
            };
        }

        public void Registrar(LimiteIA limite, int perguntasGeradas)
        {
            if (perguntasGeradas > 0)
                limite.PerguntasGeradasHoje += perguntasGeradas;
        }
    }
}
