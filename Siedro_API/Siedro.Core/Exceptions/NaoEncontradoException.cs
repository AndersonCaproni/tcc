namespace Siedro.Core.Exceptions
{
    public class NaoEncontradoException : SiedroException
    {
        public NaoEncontradoException(string modelo, params object[] argumentos) : base(modelo, argumentos)
        {
        }
    }
}
