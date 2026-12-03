using Siedro.Core.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Repositories
{
    public interface IConfirmacaoEmailRepository : IRepository<ConfirmacaoEmail>
    {
        Task<ConfirmacaoEmail> GetAtualByUsuarioAsync(long usuarioId);

        Task<List<ConfirmacaoEmail>> GetNaoInvalidadosByUsuarioAsync(long usuarioId);

        Task<int> CountByUsuarioSinceAsync(long usuarioId, DateTime desde);

        Task<DateTime?> GetUltimoEnvioAsync(long usuarioId);
    }
}
