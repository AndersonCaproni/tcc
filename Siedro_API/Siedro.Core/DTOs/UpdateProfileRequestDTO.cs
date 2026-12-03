namespace Siedro.Core.DTOs
{
    public class UpdateProfileRequestDTO
    {
        public string Nome { get; set; }
        public string CurrentPassword { get; set; }
        public string NewPassword { get; set; }
    }
}
