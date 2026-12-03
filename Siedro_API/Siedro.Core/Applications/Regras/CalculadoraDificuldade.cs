using System;

namespace Siedro.Core.Applications.Regras
{
    public static class CalculadoraDificuldade
    {
        public static int DificuldadeGlobal(int faseOrdem, int totalFasesNivel, int nivelOrdem, int totalNiveis)
        {
            faseOrdem = Math.Max(faseOrdem, 1);
            totalFasesNivel = Math.Max(totalFasesNivel, 1);
            nivelOrdem = Math.Max(nivelOrdem, 1);
            totalNiveis = Math.Max(totalNiveis, 1);

            double fracaoDentroDoNivel = (double)(faseOrdem - 1) / totalFasesNivel;
            double geral = ((nivelOrdem - 1) + fracaoDentroDoNivel) / totalNiveis;
            return (int)Math.Round(Math.Pow(Math.Clamp(geral, 0, 1), 1.6) * 100);
        }

        public static int QuantidadeAbertas(int nivelOrdem, int quantidadePerguntas)
        {
            var abertas = Math.Clamp(nivelOrdem - 1, 0, RegrasJogo.MaximoPerguntasAbertas);
            return Math.Min(abertas, quantidadePerguntas / 2);
        }
    }
}
