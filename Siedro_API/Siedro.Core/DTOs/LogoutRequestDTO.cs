using System;

namespace Siedro.Core.DTOs
{
    public class LogoutRequestDTO
    {
        public long UsuarioId { get; set; }
        public string TokenId { get; set; }
        public DateTime ExpiraEm { get; set; }
    }
}
