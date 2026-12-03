namespace Siedro.Core.DTOs
{
    public class ConfirmacaoPendenteDTO
    {
        public string Email { get; set; }
        public bool ConfirmacaoPendente { get; set; } = true;
        public int ValidadeMinutos { get; set; }
        public int ReenvioEmSegundos { get; set; }
    }
}
