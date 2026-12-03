using Siedro.Core.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Repositories
{
    public interface IRedefinicaoSenhaRepository : IRepository<RedefinicaoSenha>
    {
        Task<List<RedefinicaoSenha>> GetNaoInvalidadosByUsuarioAsync(long usuarioId);

        Task<RedefinicaoSenha> GetByCodigoHashAsync(string codigoHash);
    }
}
