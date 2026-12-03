using System.Globalization;
using System.Linq;

namespace Siedro.Core.Applications.Regras
{
    public static class IdiomasInterface
    {
        public const string Original = "pt";

        public static readonly string[] Suportados = { "pt", "en", "es", "fr", "it", "de" };

        public static string Atual => Normalizar(CultureInfo.CurrentUICulture.TwoLetterISOLanguageName);

        public static string Normalizar(string codigo)
        {
            var c = (codigo ?? string.Empty).Trim().ToLowerInvariant();
            if (c.Length > 2) c = c.Substring(0, 2);
            return Suportados.Contains(c) ? c : Original;
        }

        public static string NomeEmPortugues(string codigo) => Normalizar(codigo) switch
        {
            "en" => "Inglês",
            "es" => "Espanhol",
            "fr" => "Francês",
            "it" => "Italiano",
            "de" => "Alemão",
            _ => "Português"
        };
    }
}
