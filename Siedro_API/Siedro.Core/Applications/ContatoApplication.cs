using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Siedro.Core.Applications.Regras;
using Siedro.Core.Applications.Templates;
using Siedro.Core.DTOs;
using Siedro.Core.Exceptions;
using Siedro.Core.Interfaces.Applications;
using Siedro.Core.Interfaces.Services;
using Siedro.Core.Settings;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Siedro.Core.Applications
{
    public class ContatoApplication : IContatoApplication
    {
        private const int LimitePorEmailPorHora = 3;
        private const int LimitePorIpPorHora = 6;
        private const int TamanhoMinimoMensagem = 20;
        private const int TamanhoMaximoMensagem = 4000;

        private static readonly Dictionary<string, string> TiposValidos = new(StringComparer.OrdinalIgnoreCase)
        {
            ["bug"] = "Reportar um bug",
            ["duvida"] = "Dúvida",
            ["sugestao"] = "Sugestão",
            ["conta"] = "Problema com a conta",
            ["outro"] = "Outro assunto"
        };

        private readonly IEmailService _emailService;
        private readonly IMemoryCache _cache;
        private readonly EmailSettings _emailSettings;
        private readonly AppSettings _appSettings;
        private readonly ILogger<ContatoApplication> _logger;

        public ContatoApplication(
            IEmailService emailService,
            IMemoryCache cache,
            IOptions<EmailSettings> emailSettings,
            IOptions<AppSettings> appSettings,
            ILogger<ContatoApplication> logger)
        {
            _emailService = emailService;
            _cache = cache;
            _emailSettings = emailSettings.Value;
            _appSettings = appSettings.Value;
            _logger = logger;
        }

        public async Task<ContatoResponseDTO> EnviarAsync(ContatoRequestDTO request, string ipOrigem)
        {
            if (request == null)
                throw new ValidacaoException("Requisição inválida.");

            var nome = (request.Nome ?? string.Empty).Trim();
            var email = (request.Email ?? string.Empty).Trim();
            var assunto = (request.Assunto ?? string.Empty).Trim();
            var mensagem = (request.Mensagem ?? string.Empty).Trim();
            var tipo = (request.Tipo ?? "outro").Trim();

            if (nome.Length < 2 || nome.Length > 120)
                throw new ValidacaoException("Informe um nome válido.");

            if (!ValidadorEmail.EhValido(email))
                throw new ValidacaoException("Informe um email válido.");

            if (assunto.Length < 3 || assunto.Length > 150)
                throw new ValidacaoException("Informe um assunto entre 3 e 150 caracteres.");

            if (mensagem.Length < TamanhoMinimoMensagem)
                throw new ValidacaoException("Descreva com pelo menos {0} caracteres.", TamanhoMinimoMensagem);

            if (mensagem.Length > TamanhoMaximoMensagem)
                throw new ValidacaoException("A mensagem pode ter no máximo {0} caracteres.", TamanhoMaximoMensagem);

            if (!TiposValidos.ContainsKey(tipo))
                tipo = "outro";

            if (ContemQuebraDeLinha(nome) || ContemQuebraDeLinha(email) || ContemQuebraDeLinha(assunto))
                throw new ValidacaoException("Conteúdo inválido nos campos enviados.");

            AplicarRateLimit($"contato:email:{email.ToLowerInvariant()}", LimitePorEmailPorHora);
            if (!string.IsNullOrWhiteSpace(ipOrigem))
                AplicarRateLimit($"contato:ip:{ipOrigem}", LimitePorIpPorHora);

            var protocolo = GerarProtocolo();
            var tipoLabel = TiposValidos[tipo];

            var destinoSuporte = string.IsNullOrWhiteSpace(_appSettings.SupportEmail)
                ? _emailSettings.GetFromAddress()
                : _appSettings.SupportEmail;

            var corpoSuporte = EmailTemplates.ContatoSuporte(
                protocolo, tipoLabel, nome, email, assunto, mensagem,
                request.Pagina, request.Dispositivo, ipOrigem);

            await _emailService.EnviarAsync(destinoSuporte, $"[{protocolo}] {tipoLabel} - {assunto}", corpoSuporte);

            try
            {
                var corpoConfirmacao = EmailTemplates.ContatoConfirmacao(protocolo, nome, tipoLabel, assunto, mensagem);
                await _emailService.EnviarAsync(
                    email, $"Recebemos sua mensagem - Protocolo {protocolo}", corpoConfirmacao, EmailTemplates.ImagensPadrao());
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Falha ao enviar a confirmação do contato {Protocolo}.", protocolo);
            }

            return new ContatoResponseDTO
            {
                Protocolo = protocolo,
                Message = "Mensagem enviada com sucesso."
            };
        }

        private void AplicarRateLimit(string chave, int limite)
        {
            var atual = _cache.GetOrCreate(chave, entry =>
            {
                entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1);
                return 0;
            });

            if (atual >= limite)
                throw new RateLimitExcedidoException("Muitas mensagens enviadas. Tente novamente em 1 hora.");

            _cache.Set(chave, atual + 1, new MemoryCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1)
            });
        }

        private static bool ContemQuebraDeLinha(string valor) =>
            valor.Contains('\r', StringComparison.Ordinal) || valor.Contains('\n', StringComparison.Ordinal);

        private static string GerarProtocolo() =>
            $"SD-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..6].ToUpperInvariant()}";
    }
}
