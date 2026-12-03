using System;
using System.ComponentModel.DataAnnotations;

namespace Siedro.Core.Models
{
    public class RedefinicaoSenha : BaseEntity
    {
        public long UsuarioId { get; set; }

        [MaxLength(64)]
        public string Codigo { get; set; }

        public DateTime Expiracao { get; set; }
        public Usuario Usuario { get; set; }
    }
}
