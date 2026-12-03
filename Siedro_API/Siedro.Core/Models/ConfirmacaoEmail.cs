using System;
using System.ComponentModel.DataAnnotations;

namespace Siedro.Core.Models
{
    public class ConfirmacaoEmail : BaseEntity
    {
        public long UsuarioId { get; set; }

        [MaxLength(64)]
        public string CodigoHash { get; set; }

        public DateTime Expiracao { get; set; }

        public int Tentativas { get; set; }

        public Usuario Usuario { get; set; }
    }
}
