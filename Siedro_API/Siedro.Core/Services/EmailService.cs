using Microsoft.Extensions.Options;
using Siedro.Core.DTOs;
using Siedro.Core.Interfaces.Services;
using Siedro.Core.Settings;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Mail;
using System.Net.Mime;
using System.Threading.Tasks;

namespace Siedro.Core.Services
{
    public class EmailService : IEmailService
    {
        private readonly EmailSettings _settings;

        public EmailService(IOptions<EmailSettings> settings)
        {
            _settings = settings.Value;
        }

        public async Task EnviarAsync(string para, string assunto, string corpoHtml, IEnumerable<InlineImage> imagens = null)
        {
            if (string.IsNullOrWhiteSpace(para))
                throw new ArgumentException("O destinatário do e-mail é obrigatório.", nameof(para));

            if (!_settings.Configurado)
                throw new InvalidOperationException("SMTP não configurado (EMAIL_Host / EMAIL_Username).");

            using var mensagem = new MailMessage
            {
                From = new MailAddress(_settings.GetFromAddress(), _settings.FromName),
                Subject = assunto,
                IsBodyHtml = true
            };
            mensagem.To.Add(para);

            var anexos = imagens?.Where(i => File.Exists(i.FilePath)).ToList();
            if (anexos is { Count: > 0 })
            {
                var htmlView = AlternateView.CreateAlternateViewFromString(corpoHtml, null, MediaTypeNames.Text.Html);
                foreach (var imagem in anexos)
                {
                    htmlView.LinkedResources.Add(new LinkedResource(imagem.FilePath, imagem.MimeType)
                    {
                        ContentId = imagem.ContentId,
                        TransferEncoding = TransferEncoding.Base64
                    });
                }
                mensagem.AlternateViews.Add(htmlView);
            }
            else
            {
                mensagem.Body = corpoHtml;
            }

            using var cliente = new SmtpClient(_settings.Host, _settings.Port)
            {
                Credentials = new NetworkCredential(_settings.Username, _settings.Password),
                EnableSsl = _settings.EnableSsl
            };

            await cliente.SendMailAsync(mensagem);
        }
    }
}
