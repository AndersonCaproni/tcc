namespace Siedro.Core.Exceptions
{
    public class EmailNaoConfirmadoException : SiedroException
    {
        public const string Codigo = "EMAIL_NAO_CONFIRMADO";

        public EmailNaoConfirmadoException(string modelo, params object[] argumentos) : base(modelo, argumentos)
        {
        }
    }
}
