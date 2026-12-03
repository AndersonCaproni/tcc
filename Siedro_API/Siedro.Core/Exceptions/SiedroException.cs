using System;
using System.Globalization;

namespace Siedro.Core.Exceptions
{
    public abstract class SiedroException : Exception
    {
        protected SiedroException(string modelo, params object[] argumentos)
            : base(Formatar(modelo, argumentos))
        {
            Modelo = modelo;
            Argumentos = argumentos ?? Array.Empty<object>();
        }

        public string Modelo { get; }

        public object[] Argumentos { get; }

        private static string Formatar(string modelo, object[] argumentos) =>
            argumentos is { Length: > 0 } ? string.Format(CultureInfo.InvariantCulture, modelo, argumentos) : modelo;
    }
}
