namespace Siedro.Core.DTOs
{
    public class ResetPasswordRequestDTO
    {
        public string Codigo { get; set; }
        public string NovaSenha { get; set; }
        public string ConfirmarSenha { get; set; }
    }
}
