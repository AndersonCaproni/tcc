using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Siedro.Core.DTOs;
using Siedro.Core.Interfaces.Services;
using Siedro.Core.Settings;
using System;
using System.Collections.Generic;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace Siedro.Core.Services
{
    public class GeminiService : IInteligenciaArtificialService
    {
        private static readonly JsonSerializerOptions JsonOptions = new() { PropertyNameCaseInsensitive = true };

        private readonly HttpClient _httpClient;
        private readonly GeminiSettings _settings;
        private readonly ILogger<GeminiService> _logger;

        public GeminiService(HttpClient httpClient, IOptions<GeminiSettings> settings, ILogger<GeminiService> logger)
        {
            _httpClient = httpClient;
            _settings = settings.Value;
            _logger = logger;
        }

        public bool Disponivel => _settings.Configurado;

        public async Task<List<PerguntaGeradaDTO>> GerarPerguntasAsync(ContextoGeracaoPerguntasDTO contexto)
        {
            if (!Disponivel || contexto == null || contexto.Quantidade <= 0)
                return new List<PerguntaGeradaDTO>();

            var texto = await GerarConteudoAsync(GeminiPromptBuilder.Perguntas(contexto), respostaEmJson: true);
            var perguntas = Desserializar<List<PerguntaGeradaDTO>>(texto);

            _logger.LogInformation("Gemini gerou {Quantidade} pergunta(s) para a fase {Fase}.", perguntas?.Count ?? 0, contexto.NomeFase);
            return perguntas ?? new List<PerguntaGeradaDTO>();
        }

        public async Task<bool?> AvaliarRespostaAbertaAsync(string pergunta, string respostaEsperada, string respostaDada)
        {
            if (!Disponivel) return null;

            var texto = await GerarConteudoAsync(GeminiPromptBuilder.AvaliacaoRespostaAberta(pergunta, respostaEsperada, respostaDada));
            if (string.IsNullOrWhiteSpace(texto)) return null;

            var veredito = texto.Trim().ToUpperInvariant();
            if (veredito.Contains("INCORRETO")) return false;
            if (veredito.Contains("CORRETO")) return true;

            _logger.LogWarning("Veredito inesperado do Gemini na correção: {Veredito}", texto);
            return null;
        }

        public async Task<FeedbackFaseDTO> GerarFeedbackFaseAsync(string nomeFase, string idioma, string nivel, IReadOnlyList<RespostaAvaliadaDTO> respostas, string idiomaResposta)
        {
            if (!Disponivel || respostas == null || respostas.Count == 0)
                return null;

            var texto = await GerarConteudoAsync(GeminiPromptBuilder.FeedbackFase(nomeFase, idioma, nivel, respostas, idiomaResposta), respostaEmJson: true);
            return Desserializar<FeedbackFaseDTO>(texto);
        }

        public async Task<List<string>> TraduzirAsync(IReadOnlyList<string> textos, string idiomaDestino)
        {
            if (!Disponivel || textos == null || textos.Count == 0)
                return null;

            var texto = await GerarConteudoAsync(GeminiPromptBuilder.Traducao(textos, idiomaDestino), respostaEmJson: true);
            return Desserializar<List<string>>(texto);
        }

        private async Task<string> GerarConteudoAsync(string prompt, bool respostaEmJson = false)
        {
            object corpo = respostaEmJson
                ? new
                {
                    contents = new[] { new { parts = new[] { new { text = prompt } } } },
                    generationConfig = new { responseMimeType = "application/json" }
                }
                : new
                {
                    contents = new[] { new { parts = new[] { new { text = prompt } } } }
                };

            var url = $"{_settings.BaseUrl.TrimEnd('/')}/models/{_settings.Model}:generateContent";
            using var requisicao = new HttpRequestMessage(HttpMethod.Post, url)
            {
                Content = new StringContent(JsonSerializer.Serialize(corpo), Encoding.UTF8, "application/json")
            };
            requisicao.Headers.Add("x-goog-api-key", _settings.ApiKey);

            try
            {
                using var resposta = await _httpClient.SendAsync(requisicao);
                var conteudo = await resposta.Content.ReadAsStringAsync();

                if (!resposta.IsSuccessStatusCode)
                {
                    _logger.LogWarning("Gemini respondeu {Status} (modelo {Modelo}): {Corpo}", (int)resposta.StatusCode, _settings.Model, conteudo);
                    return null;
                }

                using var documento = JsonDocument.Parse(conteudo);
                if (!documento.RootElement.TryGetProperty("candidates", out var candidatos) || candidatos.GetArrayLength() == 0)
                {
                    _logger.LogWarning("Gemini não devolveu candidatos: {Corpo}", conteudo);
                    return null;
                }

                return candidatos[0].GetProperty("content").GetProperty("parts")[0].GetProperty("text").GetString();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Falha ao chamar o Gemini (modelo {Modelo}).", _settings.Model);
                return null;
            }
        }

        private T Desserializar<T>(string texto) where T : class
        {
            if (string.IsNullOrWhiteSpace(texto)) return null;

            var json = RemoverBlocoMarkdown(texto);
            try
            {
                return JsonSerializer.Deserialize<T>(json, JsonOptions);
            }
            catch (JsonException ex)
            {
                _logger.LogWarning(ex, "JSON inválido devolvido pelo Gemini: {Json}", json);
                return null;
            }
        }

        private static string RemoverBlocoMarkdown(string texto)
        {
            var limpo = texto.Trim();
            if (limpo.StartsWith("```json")) limpo = limpo.Substring(7);
            else if (limpo.StartsWith("```")) limpo = limpo.Substring(3);
            if (limpo.EndsWith("```")) limpo = limpo.Substring(0, limpo.Length - 3);
            return limpo.Trim();
        }
    }
}
