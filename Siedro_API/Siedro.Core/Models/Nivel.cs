using Siedro.Core.Enums;
using System.Collections.Generic;

namespace Siedro.Core.Models
{
    public class Nivel : BaseEntity
    {
        public string Nome { get; set; }
        public int Dificuldade { get; set; }
        public decimal PontuacaoMinima { get; set; }
        public int Ordem { get; set; }
        public string CorHex { get; set; }

        public ICollection<Fase> Fases { get; set; } = new List<Fase>();
        public ICollection<UsuarioNivelIdioma> UsuarioNiveisIdiomas { get; set; } = new List<UsuarioNivelIdioma>();
        public ICollection<Ranking> Rankings { get; set; } = new List<Ranking>();
    }
}
