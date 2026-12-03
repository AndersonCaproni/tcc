namespace Siedro.Core.Exceptions
{
    public class RateLimitExcedidoException : SiedroException
    {
        public RateLimitExcedidoException(string modelo, params object[] argumentos) : base(modelo, argumentos)
        {
        }
    }
}
