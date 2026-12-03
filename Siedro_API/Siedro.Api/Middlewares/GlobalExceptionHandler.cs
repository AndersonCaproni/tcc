using Microsoft.AspNetCore.Diagnostics;
using Microsoft.Extensions.Localization;
using Siedro.Api.Recursos;
using Siedro.Core.Exceptions;

namespace Siedro.Api.Middlewares
{
    public class GlobalExceptionHandler : IExceptionHandler
    {
        private const string MensagemErroInesperado = "Ocorreu um erro inesperado. Tente novamente em instantes.";

        private readonly ILogger<GlobalExceptionHandler> _logger;
        private readonly IStringLocalizer<MensagensApi> _mensagens;

        public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger, IStringLocalizer<MensagensApi> mensagens)
        {
            _logger = logger;
            _mensagens = mensagens;
        }

        public async ValueTask<bool> TryHandleAsync(HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
        {
            var status = exception switch
            {
                ValidacaoException => StatusCodes.Status400BadRequest,
                NaoAutorizadoException => StatusCodes.Status401Unauthorized,
                EmailNaoConfirmadoException => StatusCodes.Status403Forbidden,
                NaoEncontradoException => StatusCodes.Status404NotFound,
                ConflitoException => StatusCodes.Status409Conflict,
                RateLimitExcedidoException => StatusCodes.Status429TooManyRequests,
                BadHttpRequestException bad => bad.StatusCode,
                _ => StatusCodes.Status500InternalServerError
            };

            if (status >= StatusCodes.Status500InternalServerError)
                _logger.LogError(exception, "Erro não tratado em {Metodo} {Caminho}", httpContext.Request.Method, httpContext.Request.Path);

            var mensagem = exception switch
            {
                SiedroException negocio => _mensagens[negocio.Modelo, negocio.Argumentos].Value,
                BadHttpRequestException when status == StatusCodes.Status413PayloadTooLarge =>
                    _mensagens["Arquivo muito grande. O limite é {0} MB.", Siedro.Core.Applications.Regras.RegrasConta.TamanhoMaximoImagemBytes / (1024 * 1024)].Value,
                BadHttpRequestException => _mensagens["Requisição inválida."].Value,
                _ => _mensagens[MensagemErroInesperado].Value
            };

            httpContext.Response.StatusCode = status;

            object corpo = exception is EmailNaoConfirmadoException
                ? new { message = mensagem, codigo = EmailNaoConfirmadoException.Codigo }
                : new { message = mensagem };
            await httpContext.Response.WriteAsJsonAsync(corpo, cancellationToken);
            return true;
        }
    }
}
