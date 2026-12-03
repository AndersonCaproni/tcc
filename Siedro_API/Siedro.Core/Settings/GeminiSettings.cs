namespace Siedro.Core.Settings
{
    public class GeminiSettings
    {
        public string ApiKey { get; set; }
        public string Model { get; set; } = "gemini-3.5-flash-lite";
        public string BaseUrl { get; set; } = "https://generativelanguage.googleapis.com/v1beta";
        public int TimeoutSegundos { get; set; } = 30;

        public bool Configurado => !string.IsNullOrWhiteSpace(ApiKey);
    }
}
