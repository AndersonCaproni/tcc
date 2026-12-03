namespace Siedro.Core.Exceptions
{
    public class ConflitoException : SiedroException
    {
        public ConflitoException(string modelo, params object[] argumentos) : base(modelo, argumentos)
        {
        }
    }
}
