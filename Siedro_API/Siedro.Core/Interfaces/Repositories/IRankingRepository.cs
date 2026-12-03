using Siedro.Core.Models.Consultas;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Repositories
{
    public interface IRankingRepository
    {
        Task<int> CountUsuariosAsync();
        Task<List<PontuacaoUsuario>> GetTopGlobalAsync(int quantidade);
        Task<int> CountComPontuacaoGlobalMaiorAsync(decimal pontuacao);

        Task<int> CountUsuariosPorFasesAsync(IReadOnlyCollection<long> faseIds);
        Task<List<PontuacaoUsuario>> GetTopPorFasesAsync(IReadOnlyCollection<long> faseIds, int quantidade);
        Task<decimal> GetPontuacaoUsuarioPorFasesAsync(long usuarioId, IReadOnlyCollection<long> faseIds);
        Task<int> CountComPontuacaoMaiorPorFasesAsync(IReadOnlyCollection<long> faseIds, decimal pontuacao);
    }
}
