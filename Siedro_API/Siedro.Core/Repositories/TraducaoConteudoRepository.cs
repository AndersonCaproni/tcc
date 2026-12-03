using Microsoft.EntityFrameworkCore;
using Siedro.Core.DataBase;
using Siedro.Core.Enums;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Repositories
{
    public class TraducaoConteudoRepository : ITraducaoConteudoRepository
    {
        private readonly ApplicationDbContext _context;

        public TraducaoConteudoRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Dictionary<long, string>> GetTextosAsync(TipoConteudo tipo, IReadOnlyCollection<long> conteudoIds, string codigoIdioma)
        {
            if (conteudoIds.Count == 0) return new Dictionary<long, string>();

            return await _context.TraducoesConteudo
                .AsNoTracking()
                .Where(t => t.Tipo == tipo && t.CodigoIdioma == codigoIdioma && conteudoIds.Contains(t.ConteudoId))
                .ToDictionaryAsync(t => t.ConteudoId, t => t.Texto);
        }

        public async Task InserirSeNaoExistirAsync(IEnumerable<TraducaoConteudo> traducoes)
        {
            var agora = DateTime.UtcNow;
            foreach (var t in traducoes)
            {
                await _context.Database.ExecuteSqlInterpolatedAsync($@"
                    INSERT IGNORE INTO TraducoesConteudo (Tipo, ConteudoId, CodigoIdioma, Texto, GeradaPorIA, CreatedAt, UpdatedAt)
                    VALUES ({(int)t.Tipo}, {t.ConteudoId}, {t.CodigoIdioma}, {t.Texto}, {t.GeradaPorIA}, {agora}, {agora})");
            }
        }
    }
}
