using Siedro.Api.Configurations;

DotNetEnv.Env.NoClobber().TraversePath().Load();

var builder = WebApplication.CreateBuilder(args);

builder.Configuration.AdicionarVariaveisSiedro();

builder.Services
    .AddSiedroApi()
    .AddSiedroBancoDeDados(builder.Configuration)
    .AddSiedroRepositorios()
    .AddSiedroServicos(builder.Configuration)
    .AddSiedroApplications()
    .AddSiedroAutenticacao(builder.Configuration)
    .AddSiedroRateLimit(builder.Configuration)
    .AddSiedroSwagger();

var app = builder.Build();

app.UseForwardedHeaders();

app.UseRequestLocalization();
app.UseExceptionHandler();

app.UseSwagger();
app.UseSwaggerUI();

app.UseCors(ApiConfig.PoliticaCors);

app.UseAuthentication();
app.UseAuthorization();

app.UseRateLimiter();

app.MapControllers();

app.Run();
