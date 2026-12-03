namespace Siedro.Api.Configurations
{
    public static class VariaveisAmbienteConfig
    {
        public static IConfigurationBuilder AdicionarVariaveisSiedro(this IConfigurationBuilder configuracao)
        {
            var mapa = new Dictionary<string, string[]>
            {
                ["ConnectionStrings:DefaultConnection"] = new[] { "CONNECTIONSTRINGS__DEFAULTCONNECTION", "DefaultConnection" },
                ["JwtSettings:SecretKey"] = new[] { "JWT_KEY" },
                ["JwtSettings:Issuer"] = new[] { "JWT_ISSUER" },
                ["JwtSettings:Audience"] = new[] { "JWT_AUDIENCE" },
                ["GeminiSettings:ApiKey"] = new[] { "GEMINI_API_KEY" },
                ["GeminiSettings:Model"] = new[] { "GEMINI_MODEL" },
                ["EmailSettings:Host"] = new[] { "EMAIL_Host" },
                ["EmailSettings:Port"] = new[] { "EMAIL_Port" },
                ["EmailSettings:EnableSsl"] = new[] { "EMAIL_EnableSsl" },
                ["EmailSettings:Username"] = new[] { "EMAIL_Username" },
                ["EmailSettings:Password"] = new[] { "EMAIL_Password" },
                ["EmailSettings:From"] = new[] { "EMAIL_From" },
                ["EmailSettings:FromName"] = new[] { "EMAIL_FromName" },
                ["AppSettings:FrontendUrl"] = new[] { "FRONTEND_URL" },
                ["AppSettings:SupportEmail"] = new[] { "SUPPORT_EMAIL" },
            };

            var valores = new Dictionary<string, string?>();
            foreach (var (chave, variaveis) in mapa)
            {
                var valor = variaveis
                    .Select(Environment.GetEnvironmentVariable)
                    .FirstOrDefault(v => !string.IsNullOrWhiteSpace(v));

                if (valor != null)
                    valores[chave] = valor;
            }

            return configuracao.AddInMemoryCollection(valores);
        }
    }
}
