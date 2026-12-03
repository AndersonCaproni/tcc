using System.Collections.Generic;
using Siedro.Core.Models;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Applications
{
    public interface IProgressaoNivelApplication
    {
        Task<UsuarioNivelIdioma> ObterOuCriarAsync(long usuarioId, long idiomaId);

        Task<bool> AdicionarPontuacaoAsync(UsuarioNivelIdioma nivelIdioma, decimal pontos, ISet<long> fasesAprovadas);
    }
}
