using Siedro.Core.DTOs;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Applications
{
    public interface IRedefinicaoSenhaApplication
    {
        Task SolicitarAsync(ForgotPasswordRequestDTO request);
        Task<bool> ValidarCodigoAsync(string codigo);
        Task RedefinirAsync(ResetPasswordRequestDTO request);
    }
}
