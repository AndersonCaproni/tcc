using Siedro.Core.DTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Applications
{
    public interface IIdiomaApplication
    {
        Task<List<IdiomaDTO>> ListarAtivosAsync();
    }
}
