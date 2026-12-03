using System;

namespace Siedro.Core.Models
{
    public class TokenRevogado : BaseEntity
    {
        public string TokenId { get; set; }
        public long UsuarioId { get; set; }
        public DateTime DataExpiracao { get; set; }
    }
}
