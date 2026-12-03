namespace Siedro.Api.RateLimit
{
    public class RegraLimite
    {
        public int Limite { get; set; }
        public int JanelaSegundos { get; set; }

        public RegraLimite() { }

        public RegraLimite(int limite, int janelaSegundos)
        {
            Limite = limite;
            JanelaSegundos = janelaSegundos;
        }
    }

    public class RateLimitSettings
    {
        public const string Secao = "RateLimit";

        public bool Habilitado { get; set; } = true;

        public int ProxiesConfiaveis { get; set; } = 1;

        public RegraLimite GlobalPorUsuario { get; set; } = new(120, 60);

        public RegraLimite GlobalPorIp { get; set; } = new(300, 60);

        public RegraLimite LoginPorIp { get; set; } = new(60, 300);

        public RegraLimite LoginPorEmail { get; set; } = new(10, 900);

        public RegraLimite CadastroPorIp { get; set; } = new(50, 3600);

        public RegraLimite EsqueciSenhaPorIp { get; set; } = new(10, 3600);

        public RegraLimite CodigoRedefinicaoPorIp { get; set; } = new(20, 900);

        public RegraLimite ConfirmacaoEmailPorIp { get; set; } = new(20, 900);

        public RegraLimite IAPorUsuario { get; set; } = new(15, 60);
    }
}
