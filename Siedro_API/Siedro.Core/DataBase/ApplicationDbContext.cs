using Microsoft.EntityFrameworkCore;
using Siedro.Core.Models;

namespace Siedro.Core.DataBase
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }

        public DbSet<Idioma> Idiomas { get; set; }
        public DbSet<Nivel> Niveis { get; set; }
        public DbSet<Fase> Fases { get; set; }
        public DbSet<Pergunta> Perguntas { get; set; }
        public DbSet<Usuario> Usuarios { get; set; }
        public DbSet<HistoricoResposta> HistoricosRespostas { get; set; }
        public DbSet<UsuarioFase> UsuariosFases { get; set; }
        public DbSet<Ranking> Rankings { get; set; }
        public DbSet<LimiteIA> LimitesIA { get; set; }
        public DbSet<TokenRevogado> TokensRevogados { get; set; }
        public DbSet<RedefinicaoSenha> RedefinicoesSenha { get; set; }
        public DbSet<TentativaRedefinicaoSenha> TentativasRedefinicaoSenha { get; set; }
        public DbSet<ConfirmacaoEmail> ConfirmacoesEmail { get; set; }
        public DbSet<UsuarioNivelIdioma> UsuariosNiveisIdiomas { get; set; }
        public DbSet<TraducaoConteudo> TraducoesConteudo { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Usuario>()
                .Property(u => u.ImagemPerfil)
                .HasColumnType("longtext");

            modelBuilder.Entity<Idioma>().HasQueryFilter(e => e.DeletedAt == null);
            modelBuilder.Entity<Nivel>().HasQueryFilter(e => e.DeletedAt == null);
            modelBuilder.Entity<Fase>().HasQueryFilter(e => e.DeletedAt == null);
            modelBuilder.Entity<Pergunta>().HasQueryFilter(e => e.DeletedAt == null);
            modelBuilder.Entity<Usuario>().HasQueryFilter(e => e.DeletedAt == null);
            modelBuilder.Entity<UsuarioNivelIdioma>().HasQueryFilter(e => e.DeletedAt == null);

            modelBuilder.Entity<Pergunta>()
                .HasOne(p => p.Fase)
                .WithMany(f => f.Perguntas)
                .HasForeignKey(p => p.FaseId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Pergunta>()
                .HasOne(p => p.Idioma)
                .WithMany(i => i.Perguntas)
                .HasForeignKey(p => p.IdiomaId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Pergunta>()
                .HasOne(p => p.IdiomaPergunta)
                .WithMany(i => i.IdiomaPergunta)
                .HasForeignKey(p => p.IdiomaPerguntaId)
                .IsRequired(false)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Fase>()
                .HasOne(f => f.Idioma)
                .WithMany(i => i.Fases)
                .HasForeignKey(f => f.IdiomaId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Fase>()
                .HasOne(f => f.Nivel)
                .WithMany(n => n.Fases)
                .HasForeignKey(f => f.NivelId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<UsuarioNivelIdioma>()
                .HasOne(uni => uni.Usuario)
                .WithMany(u => u.UsuarioNiveisIdiomas)
                .HasForeignKey(uni => uni.UsuarioId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<UsuarioNivelIdioma>()
                .HasOne(uni => uni.Idioma)
                .WithMany(i => i.UsuarioNiveisIdiomas)
                .HasForeignKey(uni => uni.IdiomaId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<UsuarioNivelIdioma>()
                .HasOne(uni => uni.Nivel)
                .WithMany(n => n.UsuarioNiveisIdiomas)
                .HasForeignKey(uni => uni.NivelId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<UsuarioNivelIdioma>()
                .HasIndex(uni => new { uni.UsuarioId, uni.IdiomaId })
                .IsUnique();

            modelBuilder.Entity<HistoricoResposta>()
                .HasOne(h => h.Usuario)
                .WithMany(u => u.HistoricosRespostas)
                .HasForeignKey(h => h.UsuarioId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<HistoricoResposta>()
                .HasOne(h => h.Pergunta)
                .WithMany(p => p.HistoricosRespostas)
                .HasForeignKey(h => h.PerguntaId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<UsuarioFase>()
                .HasOne(uf => uf.Usuario)
                .WithMany(u => u.UsuariosFases)
                .HasForeignKey(uf => uf.UsuarioId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<UsuarioFase>()
                .HasOne(uf => uf.Fase)
                .WithMany(f => f.UsuariosFases)
                .HasForeignKey(uf => uf.FaseId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Ranking>()
                .HasOne(r => r.Usuario)
                .WithMany(u => u.Rankings)
                .HasForeignKey(r => r.UsuarioId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Ranking>()
                .HasOne(r => r.Nivel)
                .WithMany(n => n.Rankings)
                .HasForeignKey(r => r.NivelId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<RedefinicaoSenha>()
                .HasOne(r => r.Usuario)
                .WithMany()
                .HasForeignKey(r => r.UsuarioId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<RedefinicaoSenha>()
                .HasIndex(r => r.Codigo);

            modelBuilder.Entity<TentativaRedefinicaoSenha>()
                .HasIndex(t => new { t.Email, t.CreatedAt });


            modelBuilder.Entity<TentativaRedefinicaoSenha>()
                .Property(x => x.Email)
                .HasMaxLength(190);

            modelBuilder.Entity<ConfirmacaoEmail>(e =>
            {
                e.HasOne(c => c.Usuario)
                    .WithMany()
                    .HasForeignKey(c => c.UsuarioId)
                    .OnDelete(DeleteBehavior.Cascade);
                e.HasIndex(c => new { c.UsuarioId, c.CreatedAt });
                e.Property(c => c.CodigoHash).HasMaxLength(64).IsRequired();
                e.Property(c => c.Expiracao).HasPrecision(0);
                e.Property(c => c.CreatedAt).HasPrecision(0);
                e.Property(c => c.UpdatedAt).HasPrecision(0);
                e.Property(c => c.DeletedAt).HasPrecision(0);
            });

            modelBuilder.Entity<LimiteIA>()
                .HasOne(l => l.Usuario)
                .WithOne(u => u.LimiteIA)
                .HasForeignKey<LimiteIA>(l => l.UsuarioId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Usuario>()
                .Property(u => u.PontuacaoTotal)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Ranking>()
                .Property(r => r.Pontuacao)
                .HasPrecision(18, 2);

            modelBuilder.Entity<UsuarioFase>()
                .Property(uf => uf.MelhorPontuacao)
                .HasPrecision(18, 2);

            modelBuilder.Entity<HistoricoResposta>()
                .Property(h => h.PontuacaoObtida)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Nivel>()
                .Property(n => n.PontuacaoMinima)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Pergunta>()
                .Property(p => p.Pontuacao)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Idioma>()
                .Property(i => i.CorHex)
                .HasColumnType("varchar(7)")
                .HasDefaultValue("#00499c");

            modelBuilder.Entity<Nivel>()
                .Property(n => n.CorHex)
                .HasColumnType("varchar(7)")
                .HasDefaultValue("#808080");

            modelBuilder.Entity<Fase>()
                .Property(x => x.CreatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<Fase>()
                .Property(x => x.UpdatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<Fase>()
                .Property(x => x.DeletedAt)
                .HasPrecision(0);

            modelBuilder.Entity<HistoricoResposta>()
                .Property(x => x.CreatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<HistoricoResposta>()
                .Property(x => x.UpdatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<Idioma>()
                .Property(x => x.CreatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<Idioma>()
                .Property(x => x.UpdatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<Idioma>()
                .Property(x => x.DeletedAt)
                .HasPrecision(0);

            modelBuilder.Entity<LimiteIA>()
                .Property(x => x.CreatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<LimiteIA>()
                .Property(x => x.UpdatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<LimiteIA>()
                .Property(x => x.PerguntasGeradasHoje)
                .HasPrecision(0);
                
            modelBuilder.Entity<Nivel>()
                .Property(x => x.CreatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<Nivel>()
                .Property(x => x.UpdatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<Nivel>()
                .Property(x => x.DeletedAt)
                .HasPrecision(0);
                
            modelBuilder.Entity<Pergunta>()
                .Property(x => x.CreatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<Pergunta>()
                .Property(x => x.UpdatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<Pergunta>()
                .Property(x => x.DeletedAt)
                .HasPrecision(0);
                
            modelBuilder.Entity<Ranking>()
                .Property(x => x.CreatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<Ranking>()
                .Property(x => x.UpdatedAt)
                .HasPrecision(0);
                
            modelBuilder.Entity<RedefinicaoSenha>()
                .Property(x => x.Expiracao)
                .HasPrecision(0);

            modelBuilder.Entity<RedefinicaoSenha>()
                .Property(x => x.DeletedAt)
                .HasPrecision(0);
                
            modelBuilder.Entity<RedefinicaoSenha>()
                .Property(x => x.CreatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<RedefinicaoSenha>()
                .Property(x => x.UpdatedAt)
                .HasPrecision(0);
                
            modelBuilder.Entity<TentativaRedefinicaoSenha>()
                .Property(x => x.CreatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<TentativaRedefinicaoSenha>()
                .Property(x => x.UpdatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<TentativaRedefinicaoSenha>()
                .Property(x => x.DeletedAt)
                .HasPrecision(0);
                
            modelBuilder.Entity<TokenRevogado>()
                .Property(x => x.DataExpiracao)
                .HasPrecision(0);
                
            modelBuilder.Entity<TokenRevogado>()
                .Property(x => x.CreatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<TokenRevogado>()
                .Property(x => x.UpdatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<TokenRevogado>()
                .Property(x => x.DeletedAt)
                .HasPrecision(0);  
                
            modelBuilder.Entity<Usuario>()
                .Property(x => x.CreatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<Usuario>()
                .Property(x => x.UpdatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<Usuario>()
                .Property(x => x.DeletedAt)
                .HasPrecision(0);    
                
            modelBuilder.Entity<UsuarioFase>()
                .Property(x => x.CreatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<UsuarioFase>()
                .Property(x => x.UpdatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<UsuarioFase>()
                .Property(x => x.ConcluidaEm)
                .HasPrecision(0);

            modelBuilder.Entity<UsuarioNivelIdioma>()
                .Property(uni => uni.Pontuacao)
                .HasPrecision(18, 2);

            modelBuilder.Entity<UsuarioNivelIdioma>()
                .Property(x => x.CreatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<UsuarioNivelIdioma>()
                .Property(x => x.UpdatedAt)
                .HasPrecision(0);

            modelBuilder.Entity<UsuarioNivelIdioma>()
                .Property(x => x.DeletedAt)
                .HasPrecision(0);

            modelBuilder.Entity<TraducaoConteudo>(e =>
            {
                e.Property(x => x.CodigoIdioma).HasMaxLength(10).IsRequired();
                e.Property(x => x.Texto).HasMaxLength(200).IsRequired();
                e.Property(x => x.CreatedAt).HasPrecision(0);
                e.Property(x => x.UpdatedAt).HasPrecision(0);
                e.HasIndex(x => new { x.Tipo, x.ConteudoId, x.CodigoIdioma }).IsUnique();
            });
        }
    }
}
