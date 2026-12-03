using Siedro.Core.Models;
using System;
using System.Threading.Tasks;

namespace Siedro.Core.Interfaces.Repositories
{
    public interface ITentativaRedefinicaoSenhaRepository : IRepository<TentativaRedefinicaoSenha>
    {
        Task<int> CountByEmailSinceAsync(string email, DateTime desde);
    }
}
