using Microsoft.EntityFrameworkCore;
using Siedro.Core.DataBase;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Repositories
{
    public class PerguntaRepository : Repository<Pergunta>, IPerguntaRepository
    {
        public PerguntaRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<List<Pergunta>> GetRandomByFaseAsync(long faseId, long? idiomaPerguntaId, int quantidade, IEnumerable<long> excluirIds = null)
        {
            if (quantidade <= 0) return new List<Pergunta>();

            var query = _dbSet.Where(p => p.FaseId == faseId);
            if (idiomaPerguntaId.HasValue)
                query = query.Where(p => p.IdiomaPerguntaId == idiomaPerguntaId.Value);

            var excluir = excluirIds?.Where(id => id > 0).ToList();
            if (excluir is { Count: > 0 })
                query = query.Where(p => !excluir.Contains(p.Id));

            return await query
                .OrderBy(p => Guid.NewGuid())
                .Take(quantidade)
                .ToListAsync();
        }

        public async Task<List<Pergunta>> GetByIdsAsync(IEnumerable<long> ids)
        {
            var lista = ids.Distinct().ToList();
            return await _dbSet.Where(p => lista.Contains(p.Id)).ToListAsync();
        }
    }
}
