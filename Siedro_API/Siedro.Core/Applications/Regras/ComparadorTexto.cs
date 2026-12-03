using System;
using System.Globalization;
using System.Linq;
using System.Text;

namespace Siedro.Core.Applications.Regras
{
    public static class ComparadorTexto
    {
        public static bool Iguais(string a, string b)
        {
            if (a == null || b == null) return false;
            return string.Equals(a.Trim(), b.Trim(), StringComparison.OrdinalIgnoreCase);
        }

        public static bool Equivalentes(string a, string b)
        {
            var na = Normalizar(a);
            return na.Length > 0 && na == Normalizar(b);
        }

        private static string Normalizar(string texto)
        {
            if (string.IsNullOrWhiteSpace(texto)) return string.Empty;

            var semAcento = new StringBuilder();
            foreach (var c in texto.Normalize(NormalizationForm.FormD))
            {
                if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark)
                    semAcento.Append(c);
            }

            var apenasLetras = new string(semAcento.ToString()
                .Select(c => char.IsLetterOrDigit(c) ? char.ToLowerInvariant(c) : ' ')
                .ToArray());

            return string.Join(' ', apenasLetras.Split(' ', StringSplitOptions.RemoveEmptyEntries));
        }
    }
}
