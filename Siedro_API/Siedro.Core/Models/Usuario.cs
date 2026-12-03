using System.Collections.Generic;

namespace Siedro.Core.Models
{
    public class Usuario : BaseEntity
    {
        public string Nome { get; set; }
        public string Email { get; set; }
        public string SenhaHash { get; set; }
        public string Token { get; set; }
        public string ImagemPerfil { get; set; }
        public decimal PontuacaoTotal { get; set; }
        public bool Ativo { get; set; }

        public bool EmailConfirmado { get; set; }

        public ICollection<UsuarioNivelIdioma> UsuarioNiveisIdiomas { get; set; } = new List<UsuarioNivelIdioma>();
        public ICollection<HistoricoResposta> HistoricosRespostas { get; set; } = new List<HistoricoResposta>();
        public ICollection<UsuarioFase> UsuariosFases { get; set; } = new List<UsuarioFase>();
        public ICollection<Ranking> Rankings { get; set; } = new List<Ranking>();
        public LimiteIA LimiteIA { get; set; }
    }
}