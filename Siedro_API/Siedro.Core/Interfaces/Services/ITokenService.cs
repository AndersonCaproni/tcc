using Siedro.Core.Models;

namespace Siedro.Core.Interfaces.Services
{
    public interface ITokenService
    {
        string GerarToken(Usuario usuario);
    }
}
