using Microsoft.EntityFrameworkCore;
using Siedro.Core.DataBase;
using Siedro.Core.Interfaces.Repositories;
using Siedro.Core.Models.Consultas;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Siedro.Core.Repositories
{
    public class RankingRepository : IRankingRepository
    {
        private readonly ApplicationDbContext _context;

        public RankingRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<int> CountUsuariosAsync()
        {
            return await _context.Usuarios.CountAsync();
        }

        public async Task<List<PontuacaoUsuario>> GetTopGlobalAsync(int quantidade)
        {
            return await _context.Usuarios
                .OrderByDescending(u => u.PontuacaoTotal)
                .ThenBy(u => u.Nome)
                .Take(quantidade)
                .Select(u => new PontuacaoUsuario
                {
                    UsuarioId = u.Id,
                    Nome = u.Nome,
                    ImagemPerfil = u.ImagemPerfil,
                    Pontuacao = u.PontuacaoTotal
                })
                .ToListAsync();
        }

        public async Task<int> CountComPontuacaoGlobalMaiorAsync(decimal pontuacao)
        {
            return await _context.Usuarios.CountAsync(u => u.PontuacaoTotal > pontuacao);
        }

        public async Task<int> CountUsuariosPorFasesAsync(IReadOnlyCollection<long> faseIds)
        {
            return await SomaPorUsuario(faseIds).CountAsync();
        }

        public async Task<List<PontuacaoUsuario>> GetTopPorFasesAsync(IReadOnlyCollection<long> faseIds, int quantidade)
        {
            var query =
                from soma in SomaPorUsuario(faseIds)
                join usuario in _context.Usuarios on soma.UsuarioId equals usuario.Id
                orderby soma.Total descending, usuario.Nome
                select new PontuacaoUsuario
                {
                    UsuarioId = usuario.Id,
                    Nome = usuario.Nome,
                    ImagemPerfil = usuario.ImagemPerfil,
                    Pontuacao = soma.Total
                };

            return await query.Take(quantidade).ToListAsync();
        }

        public async Task<decimal> GetPontuacaoUsuarioPorFasesAsync(long usuarioId, IReadOnlyCollection<long> faseIds)
        {
            return await _context.UsuariosFases
                .Where(uf => uf.UsuarioId == usuarioId && faseIds.Contains(uf.FaseId))
                .SumAsync(uf => uf.MelhorPontuacao);
        }

        public async Task<int> CountComPontuacaoMaiorPorFasesAsync(IReadOnlyCollection<long> faseIds, decimal pontuacao)
        {
            return await SomaPorUsuario(faseIds).CountAsync(s => s.Total > pontuacao);
        }

        private IQueryable<SomaUsuario> SomaPorUsuario(IReadOnlyCollection<long> faseIds)
        {
            return _context.UsuariosFases
                .Where(uf => faseIds.Contains(uf.FaseId))
                .GroupBy(uf => uf.UsuarioId)
                .Select(g => new SomaUsuario { UsuarioId = g.Key, Total = g.Sum(uf => uf.MelhorPontuacao) });
        }

        private class SomaUsuario
        {
            public long UsuarioId { get; set; }
            public decimal Total { get; set; }
        }
    }
}
