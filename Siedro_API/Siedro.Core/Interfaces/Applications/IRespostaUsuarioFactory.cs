using Siedro.Core.DTOs;
using Siedro.Core.Models;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Applications
{
    public interface IRespostaUsuarioFactory
    {
        Task<AuthResponseDTO> CriarAsync(Usuario usuario, string token);
    }
}
