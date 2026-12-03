using System;
using System.Net.Mail;

namespace Siedro.Core.Applications.Regras
{
    public static class ValidadorEmail
    {
        public static bool EhValido(string email)
        {
            if (string.IsNullOrWhiteSpace(email) || email.Length > 254) return false;

            try
            {
                var endereco = new MailAddress(email);
                return endereco.Address == email && email.Contains('.', StringComparison.Ordinal);
            }
            catch (FormatException)
            {
                return false;
            }
        }

        public static string Normalizar(string email) => (email ?? string.Empty).Trim();
    }
}
