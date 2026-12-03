using Siedro.Core.DTOs;
using System;
using System.IO;
using System.Text.Encodings.Web;

namespace Siedro.Core.Applications.Templates
{
    public static class EmailTemplates
    {
        public const string LogoContentId = "siedro-logo";

        public static InlineImage[] ImagensPadrao() => new[]
        {
            new InlineImage(LogoContentId, Path.Combine(AppContext.BaseDirectory, "Assets", "logo.png"), "image/png")
        };

        public static string RedefinicaoSenha(string nome, string link, int validadeMinutos)
        {
            return $@"<!DOCTYPE html>
<html lang='pt-BR'>
<head>
    <meta charset='UTF-8'>
    <meta name='viewport' content='width=device-width, initial-scale=1.0'>
    <title>Redefinição de Senha - Siedro</title>
</head>
<body style='margin:0; padding:0; background-color:#F5F7FA; font-family:-apple-system, BlinkMacSystemFont, ""Segoe UI"", Roboto, Arial, sans-serif;'>
    <table width='100%' cellpadding='0' cellspacing='0' border='0' style='background-color:#F5F7FA; padding:40px 16px;'>
        <tr>
            <td align='center'>
                <table width='600' cellpadding='0' cellspacing='0' border='0' style='max-width:600px; width:100%; background:#FFFFFF; border-radius:16px; overflow:hidden; box-shadow:0 8px 24px rgba(0, 102, 255, 0.08);'>
                    <tr>
                        <td align='center' style='background:linear-gradient(135deg, #0066FF 0%, #004ec2 100%); padding:36px 24px 28px 24px;'>
                            <img src='cid:siedro-logo' alt='Siedro' width='96' height='96' style='display:block; border:0; outline:none; text-decoration:none; border-radius:50%; background:#FFFFFF; padding:8px;' />
                            <h1 style='margin:18px 0 0 0; color:#1A1A1A; font-size:26px; font-weight:700; letter-spacing:-0.5px;'>Redefinição de Senha</h1>
                            <p style='margin:6px 0 0 0; color:#374151; font-size:14px;'>Siedro</p>
                        </td>
                    </tr>

                    <tr>
                        <td style='padding:40px 40px 8px 40px; color:#1A1A1A; font-size:16px; line-height:1.6;'>
                            <p style='margin:0 0 16px 0; font-size:18px;'>Olá, <strong style='color:#0066FF;'>{E(nome)}</strong>!</p>
                            <p style='margin:0 0 24px 0; color:#374151;'>
                                Recebemos uma solicitação para redefinir a senha da sua conta no <strong>Siedro</strong>.
                                Clique no botão abaixo para criar uma nova senha.
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td align='center' style='padding:28px 40px 8px 40px;'>
                            <a href='{E(link)}' style='background:#0066FF; color:#FFFFFF; text-decoration:none; padding:14px 36px; border-radius:999px; display:inline-block; font-weight:600; font-size:16px; box-shadow:0 4px 12px rgba(0, 102, 255, 0.3);'>
                                Redefinir Senha
                            </a>
                        </td>
                    </tr>

                    <tr>
                        <td style='padding:24px 40px 8px 40px; color:#374151; font-size:14px; line-height:1.6;'>
                            <p style='margin:0 0 12px 0;'>
                                ⏱ Este link expira em <strong>{validadeMinutos} minutos</strong>.
                            </p>
                            <p style='margin:0; color:#757575; font-size:13px;'>
                                Se você não solicitou esta alteração, pode ignorar este email com segurança — sua senha continuará a mesma.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style='padding:24px 40px;'>
                            <hr style='border:none; border-top:1px solid #E0E0E0; margin:0;' />
                        </td>
                    </tr>

                    <tr>
                        <td align='center' style='padding:0 40px 32px 40px; color:#757575; font-size:12px; line-height:1.6;'>
                            <p style='margin:0 0 6px 0;'><strong style='color:#0066FF;'>Siedro</strong></p>
                            <p style='margin:0;'>© {DateTime.UtcNow.Year} Siedro. Todos os direitos reservados.</p>
                            <p style='margin:8px 0 0 0;'>Este é um email automático, por favor não responda.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>";
        }

        public static string ConfirmacaoEmail(string nome, string codigo, int validadeMinutos)
        {
            return $@"<!DOCTYPE html>
<html lang='pt-BR'>
<head>
    <meta charset='UTF-8'>
    <meta name='viewport' content='width=device-width, initial-scale=1.0'>
    <title>Confirme seu e-mail - Siedro</title>
</head>
<body style='margin:0; padding:0; background-color:#F5F7FA; font-family:-apple-system, BlinkMacSystemFont, ""Segoe UI"", Roboto, Arial, sans-serif;'>
    <table width='100%' cellpadding='0' cellspacing='0' border='0' style='background-color:#F5F7FA; padding:40px 16px;'>
        <tr>
            <td align='center'>
                <table width='600' cellpadding='0' cellspacing='0' border='0' style='max-width:600px; width:100%; background:#FFFFFF; border-radius:16px; overflow:hidden; box-shadow:0 8px 24px rgba(0, 102, 255, 0.08);'>
                    <tr>
                        <td align='center' style='background:linear-gradient(135deg, #0066FF 0%, #004ec2 100%); padding:36px 24px 28px 24px;'>
                            <img src='cid:siedro-logo' alt='Siedro' width='96' height='96' style='display:block; border:0; outline:none; text-decoration:none; border-radius:50%; background:#FFFFFF; padding:8px;' />
                            <h1 style='margin:18px 0 0 0; color:#FFFFFF; font-size:26px; font-weight:700; letter-spacing:-0.5px;'>Confirme seu e-mail</h1>
                            <p style='margin:6px 0 0 0; color:rgba(255,255,255,0.85); font-size:14px;'>Siedro</p>
                        </td>
                    </tr>

                    <tr>
                        <td style='padding:40px 40px 8px 40px; color:#1A1A1A; font-size:16px; line-height:1.6;'>
                            <p style='margin:0 0 16px 0; font-size:18px;'>Olá, <strong style='color:#0066FF;'>{E(nome)}</strong>!</p>
                            <p style='margin:0 0 24px 0; color:#374151;'>
                                Que bom ter você no <strong>Siedro</strong>! Para ativar sua conta, digite o código abaixo no app.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td align='center' style='padding:0 40px 8px 40px;'>
                            <div style='background:rgba(0,102,255,0.06); border:1px solid rgba(0,102,255,0.15); border-radius:12px; padding:20px 28px;'>
                                <p style='margin:0 0 6px 0; color:#757575; font-size:11px; letter-spacing:1.5px; font-weight:700;'>CÓDIGO DE CONFIRMAÇÃO</p>
                                <p style='margin:0; color:#0066FF; font-size:34px; font-weight:800; letter-spacing:10px; font-family:""SFMono-Regular"", Consolas, ""Liberation Mono"", monospace;'>{E(codigo)}</p>
                            </div>
                        </td>
                    </tr>

                    <tr>
                        <td style='padding:24px 40px 8px 40px; color:#374151; font-size:14px; line-height:1.6;'>
                            <p style='margin:0 0 12px 0;'>
                                ⏱ Este código expira em <strong>{validadeMinutos} minutos</strong>. Se ele expirar, peça um novo na tela de confirmação.
                            </p>
                            <p style='margin:0; color:#757575; font-size:13px;'>
                                Se você não criou uma conta no Siedro, pode ignorar este email com segurança — sem a confirmação, a conta não é ativada.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style='padding:24px 40px;'>
                            <hr style='border:none; border-top:1px solid #E0E0E0; margin:0;' />
                        </td>
                    </tr>

                    <tr>
                        <td align='center' style='padding:0 40px 32px 40px; color:#757575; font-size:12px; line-height:1.6;'>
                            <p style='margin:0 0 6px 0;'><strong style='color:#0066FF;'>Siedro</strong></p>
                            <p style='margin:0;'>© {DateTime.UtcNow.Year} Siedro. Todos os direitos reservados.</p>
                            <p style='margin:8px 0 0 0;'>Este é um email automático, por favor não responda.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>";
        }

        public static string ContatoSuporte(
            string protocolo, string tipoLabel, string nome, string email, string assunto,
            string mensagem, string pagina, string dispositivo, string ip)
        {
            var mensagemHtml = E(mensagem).Replace("\n", "<br />");
            var recebidoEm = DateTime.UtcNow.ToString("dd/MM/yyyy HH:mm 'UTC'");

            return $@"<!DOCTYPE html>
<html lang='pt-BR'>
<head>
    <meta charset='UTF-8'>
    <meta name='viewport' content='width=device-width, initial-scale=1.0'>
    <title>Novo contato - Siedro</title>
</head>
<body style='margin:0; padding:0; background-color:#F5F7FA; font-family:-apple-system, BlinkMacSystemFont, ""Segoe UI"", Roboto, Arial, sans-serif;'>
    <table width='100%' cellpadding='0' cellspacing='0' border='0' style='background-color:#F5F7FA; padding:40px 16px;'>
        <tr>
            <td align='center'>
                <table width='640' cellpadding='0' cellspacing='0' border='0' style='max-width:640px; width:100%; background:#FFFFFF; border-radius:16px; overflow:hidden; box-shadow:0 8px 24px rgba(0, 102, 255, 0.08);'>
                    <tr>
                        <td style='background:linear-gradient(135deg, #0066FF 0%, #004ec2 100%); padding:28px 32px;'>
                            <p style='margin:0 0 6px 0; color:#FFFFFF; font-size:12px; letter-spacing:2px; font-weight:700;'>NOVO CONTATO</p>
                            <h1 style='margin:0; color:#FFFFFF; font-size:22px; font-weight:700;'>{E(assunto)}</h1>
                            <p style='margin:8px 0 0 0; color:rgba(255,255,255,0.85); font-size:13px;'>{E(tipoLabel)} &nbsp;·&nbsp; Protocolo <strong>{E(protocolo)}</strong></p>
                        </td>
                    </tr>

                    <tr>
                        <td style='padding:28px 32px 8px 32px;'>
                            <table width='100%' cellpadding='0' cellspacing='0' border='0' style='font-size:14px; color:#1A1A1A;'>
                                <tr>
                                    <td style='padding:6px 0; color:#757575; width:120px;'>Nome</td>
                                    <td style='padding:6px 0;'><strong>{E(nome)}</strong></td>
                                </tr>
                                <tr>
                                    <td style='padding:6px 0; color:#757575;'>Email</td>
                                    <td style='padding:6px 0;'><a href='mailto:{E(email)}' style='color:#0066FF; text-decoration:none;'>{E(email)}</a></td>
                                </tr>
                                <tr>
                                    <td style='padding:6px 0; color:#757575;'>Recebido em</td>
                                    <td style='padding:6px 0;'>{recebidoEm}</td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <tr>
                        <td style='padding:20px 32px;'>
                            <div style='background:#F5F7FA; border-left:4px solid #0066FF; border-radius:8px; padding:18px 20px; color:#1A1A1A; font-size:15px; line-height:1.7;'>
                                {mensagemHtml}
                            </div>
                        </td>
                    </tr>

                    <tr>
                        <td style='padding:0 32px 24px 32px;'>
                            <p style='margin:0 0 8px 0; color:#757575; font-size:11px; letter-spacing:1px; font-weight:700;'>DIAGNÓSTICO</p>
                            <table width='100%' cellpadding='0' cellspacing='0' border='0' style='font-size:13px; color:#374151;'>
                                <tr>
                                    <td style='padding:4px 0; color:#757575; width:120px;'>Página</td>
                                    <td style='padding:4px 0;'>{E(string.IsNullOrWhiteSpace(pagina) ? "-" : pagina)}</td>
                                </tr>
                                <tr>
                                    <td style='padding:4px 0; color:#757575;'>Dispositivo</td>
                                    <td style='padding:4px 0;'>{E(string.IsNullOrWhiteSpace(dispositivo) ? "-" : dispositivo)}</td>
                                </tr>
                                <tr>
                                    <td style='padding:4px 0; color:#757575;'>Origem</td>
                                    <td style='padding:4px 0;'>{E(string.IsNullOrWhiteSpace(ip) ? "-" : ip)}</td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <tr>
                        <td align='center' style='padding:0 32px 28px 32px;'>
                            <a href='mailto:{E(email)}?subject=Re: [{E(protocolo)}] {E(assunto)}' style='background:#0066FF; color:#FFFFFF; text-decoration:none; padding:12px 32px; border-radius:999px; display:inline-block; font-weight:600; font-size:14px;'>
                                Responder ao usuário
                            </a>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>";
        }

        public static string ContatoConfirmacao(
            string protocolo, string nome, string tipoLabel, string assunto, string mensagem)
        {
            var mensagemHtml = E(mensagem).Replace("\n", "<br />");

            return $@"<!DOCTYPE html>
<html lang='pt-BR'>
<head>
    <meta charset='UTF-8'>
    <meta name='viewport' content='width=device-width, initial-scale=1.0'>
    <title>Recebemos sua mensagem - Siedro</title>
</head>
<body style='margin:0; padding:0; background-color:#F5F7FA; font-family:-apple-system, BlinkMacSystemFont, ""Segoe UI"", Roboto, Arial, sans-serif;'>
    <table width='100%' cellpadding='0' cellspacing='0' border='0' style='background-color:#F5F7FA; padding:40px 16px;'>
        <tr>
            <td align='center'>
                <table width='600' cellpadding='0' cellspacing='0' border='0' style='max-width:600px; width:100%; background:#FFFFFF; border-radius:16px; overflow:hidden; box-shadow:0 8px 24px rgba(0, 102, 255, 0.08);'>
                    <tr>
                        <td align='center' style='background:linear-gradient(135deg, #0066FF 0%, #004ec2 100%); padding:36px 24px 28px 24px;'>
                            <img src='cid:siedro-logo' alt='Siedro' width='96' height='96' style='display:block; border:0; outline:none; text-decoration:none; border-radius:50%; background:#FFFFFF; padding:8px;' />
                            <h1 style='margin:18px 0 0 0; color:#FFFFFF; font-size:26px; font-weight:700; letter-spacing:-0.5px;'>Recebemos sua mensagem</h1>
                            <p style='margin:6px 0 0 0; color:rgba(255,255,255,0.85); font-size:14px;'>Siedro</p>
                        </td>
                    </tr>

                    <tr>
                        <td style='padding:36px 40px 8px 40px; color:#1A1A1A; font-size:16px; line-height:1.6;'>
                            <p style='margin:0 0 16px 0; font-size:18px;'>Olá, <strong style='color:#0066FF;'>{E(nome)}</strong>!</p>
                            <p style='margin:0 0 24px 0; color:#374151;'>
                                Sua mensagem chegou até a nossa equipe e já está na fila de atendimento.
                                Respondemos por email em até <strong>2 dias úteis</strong>.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td align='center' style='padding:0 40px 8px 40px;'>
                            <div style='background:rgba(0,102,255,0.06); border:1px solid rgba(0,102,255,0.15); border-radius:12px; padding:18px 24px;'>
                                <p style='margin:0 0 4px 0; color:#757575; font-size:11px; letter-spacing:1.5px; font-weight:700;'>PROTOCOLO</p>
                                <p style='margin:0; color:#0066FF; font-size:22px; font-weight:800; letter-spacing:1px;'>{E(protocolo)}</p>
                            </div>
                        </td>
                    </tr>

                    <tr>
                        <td style='padding:28px 40px 8px 40px;'>
                            <p style='margin:0 0 10px 0; color:#757575; font-size:11px; letter-spacing:1.5px; font-weight:700;'>RESUMO DO SEU ENVIO</p>
                            <table width='100%' cellpadding='0' cellspacing='0' border='0' style='font-size:14px; color:#1A1A1A;'>
                                <tr>
                                    <td style='padding:5px 0; color:#757575; width:90px;'>Tipo</td>
                                    <td style='padding:5px 0;'>{E(tipoLabel)}</td>
                                </tr>
                                <tr>
                                    <td style='padding:5px 0; color:#757575;'>Assunto</td>
                                    <td style='padding:5px 0;'><strong>{E(assunto)}</strong></td>
                                </tr>
                            </table>
                            <div style='margin-top:14px; background:#F5F7FA; border-radius:10px; padding:16px 18px; color:#374151; font-size:14px; line-height:1.7;'>
                                {mensagemHtml}
                            </div>
                        </td>
                    </tr>

                    <tr>
                        <td style='padding:24px 40px;'>
                            <hr style='border:none; border-top:1px solid #E0E0E0; margin:0;' />
                        </td>
                    </tr>

                    <tr>
                        <td align='center' style='padding:0 40px 32px 40px; color:#757575; font-size:12px; line-height:1.6;'>
                            <p style='margin:0 0 6px 0;'><strong style='color:#0066FF;'>Siedro</strong></p>
                            <p style='margin:0;'>© {DateTime.UtcNow.Year} Siedro. Todos os direitos reservados.</p>
                            <p style='margin:8px 0 0 0;'>Este é um email automático, por favor não responda.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>";
        }

        private static string E(string valor) =>
            HtmlEncoder.Default.Encode(valor ?? string.Empty);
    }
}
