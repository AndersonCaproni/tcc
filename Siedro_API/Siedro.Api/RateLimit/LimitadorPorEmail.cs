using System.Threading.RateLimiting;

namespace Siedro.Api.RateLimit
{
    public sealed class LimitadorPorEmail : IDisposable
    {
        private readonly PartitionedRateLimiter<string> _limitador;
        private readonly RateLimitSettings _config;

        public LimitadorPorEmail(RateLimitSettings config)
        {
            _config = config;
            _limitador = PartitionedRateLimiter.Create<string, string>(chave =>
            {
                var regra = ObterRegra(chave.Split(':', 2)[0]);
                return RateLimitPartition.GetSlidingWindowLimiter(chave, _ => new SlidingWindowRateLimiterOptions
                {
                    PermitLimit = regra.Limite,
                    Window = TimeSpan.FromSeconds(regra.JanelaSegundos),
                    SegmentsPerWindow = 6,
                    QueueLimit = 0,
                    AutoReplenishment = true
                });
            });
        }

        public TimeSpan? TentarConsumir(string regra, string email)
        {
            var chave = $"{regra}:{email.Trim().ToLowerInvariant()}";
            using var lease = _limitador.AttemptAcquire(chave);
            if (lease.IsAcquired)
                return null;

            return lease.TryGetMetadata(MetadataName.RetryAfter, out var espera)
                ? espera
                : TimeSpan.FromSeconds(ObterRegra(regra).JanelaSegundos);
        }

        private RegraLimite ObterRegra(string regra) => regra switch
        {
            RegrasEmail.Login => _config.LoginPorEmail,
            _ => throw new ArgumentOutOfRangeException(nameof(regra), regra, "Regra de limite por e-mail desconhecida.")
        };

        public void Dispose() => _limitador.Dispose();
    }

    public static class RegrasEmail
    {
        public const string Login = "login";
    }
}
