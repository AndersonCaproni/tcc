using Siedro.Core.DTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Services
{
    public interface IEmailService
    {
        Task EnviarAsync(string para, string assunto, string corpoHtml, IEnumerable<InlineImage> imagens = null);
    }
}
