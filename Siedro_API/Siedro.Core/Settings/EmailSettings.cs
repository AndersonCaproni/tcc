namespace Siedro.Core.Settings
{
    public class EmailSettings
    {
        public string Host { get; set; }
        public int Port { get; set; } = 587;
        public bool EnableSsl { get; set; } = true;
        public string Username { get; set; }
        public string Password { get; set; }
        public string From { get; set; }
        public string FromName { get; set; }

        public bool Configurado => !string.IsNullOrWhiteSpace(Host) && !string.IsNullOrWhiteSpace(Username);

        public string GetFromAddress() => string.IsNullOrWhiteSpace(From) ? Username : From;
    }
}
