using Microsoft.EntityFrameworkCore;
using Siedro.Core.DataBase;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models;
using System;
using System.Threading.Tasks;

namespace Siedro.Core.Repositories
{
    public class TentativaRedefinicaoSenhaRepository : Repository<TentativaRedefinicaoSenha>, ITentativaRedefinicaoSenhaRepository
    {
        public TentativaRedefinicaoSenhaRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<int> CountByEmailSinceAsync(string email, DateTime desde)
        {
            return await _dbSet.CountAsync(t => t.Email == email && t.CreatedAt >= desde);
        }
    }
}
