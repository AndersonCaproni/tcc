using System;

namespace Siedro.Core.Applications.Regras
{
    public static class RegrasJogo
    {
        public const int PerguntasPorFasePadrao = 5;
        public const int LimiteDiarioPerguntasIA = 20;
        public const decimal PercentualAprovacao = 0.60m;
        public const int PontosPorDificuldade = 10;
        public const int MaximoPerguntasAbertas = 2;
        public const int TamanhoRanking = 99;
        public const int QuantidadeConquistasDashboard = 5;

        public static int PerguntasDaFase(int qtdPerguntas) => qtdPerguntas > 0 ? qtdPerguntas : PerguntasPorFasePadrao;

        public static int PontuacaoMaximaDaFase(int qtdPerguntas, int dificuldade) =>
            PerguntasDaFase(qtdPerguntas) * Math.Max(1, dificuldade) * PontosPorDificuldade;
    }

    public static class DiaCotaIA
    {
        private const string FusoId = "America/Sao_Paulo";

        private static readonly TimeZoneInfo Fuso = CarregarFuso();

        private static TimeZoneInfo CarregarFuso()
        {
            try { return TimeZoneInfo.FindSystemTimeZoneById(FusoId); }
            catch (Exception) { return TimeZoneInfo.CreateCustomTimeZone(FusoId, TimeSpan.FromHours(-3), FusoId, FusoId); }
        }

        public static DateTime Hoje() => TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, Fuso).Date;

        public static DateTime ProximaRenovacaoUtc()
        {
            var amanha = DateTime.SpecifyKind(Hoje().AddDays(1), DateTimeKind.Unspecified);
            return TimeZoneInfo.ConvertTimeToUtc(amanha, Fuso);
        }
    }

    public static class RegrasConta
    {
        public const int TamanhoMinimoSenha = 6;
        public const int TamanhoMinimoNome = 2;
        public const int TamanhoMaximoNome = 120;
        public const int ValidadeRedefinicaoMinutos = 15;
        public const int LimiteSolicitacoesRedefinicaoPorHora = 3;
        public const int TamanhoMaximoImagemBytes = 5 * 1024 * 1024;

        public const int TamanhoCodigoConfirmacao = 6;
        public const int ValidadeConfirmacaoEmailMinutos = 30;
        public const int TentativasMaximasCodigoConfirmacao = 5;
        public const int LimiteEnviosConfirmacaoPorHora = 5;
        public const int IntervaloReenvioConfirmacaoSegundos = 60;
    }
}
