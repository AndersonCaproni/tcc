namespace Siedro.Core.Exceptions
{
    public class ValidacaoException : SiedroException
    {
        public ValidacaoException(string modelo, params object[] argumentos) : base(modelo, argumentos)
        {
        }
    }
}
