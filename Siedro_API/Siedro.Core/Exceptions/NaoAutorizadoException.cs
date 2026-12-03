namespace Siedro.Core.Exceptions
{
    public class NaoAutorizadoException : SiedroException
    {
        public NaoAutorizadoException(string modelo, params object[] argumentos) : base(modelo, argumentos)
        {
        }
    }
}
