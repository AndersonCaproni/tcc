# Siedro

**Plataforma gamificada de ensino de idiomas com exercícios gerados por inteligência artificial e adaptados ao progresso do estudante.**

[Aplicativo](https://app.siedro.site) · [Site institucional](https://siedro.site) · [Arquitetura](#arquitetura) · [Como executar](#como-executar-localmente)

![.NET 9](https://img.shields.io/badge/.NET-9-512BD4?logo=dotnet&logoColor=white)
![ASP.NET Core](https://img.shields.io/badge/ASP.NET_Core-Web_API-512BD4)
![React Native](https://img.shields.io/badge/React_Native-0.81-61DAFB?logo=react&logoColor=black)
![Expo](https://img.shields.io/badge/Expo-SDK_54-000020?logo=expo&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.4-4479A1?logo=mysql&logoColor=white)
![Google Cloud Run](https://img.shields.io/badge/Google_Cloud-Run-4285F4?logo=googlecloud&logoColor=white)

---

## Sumário

- [Sobre o projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Telas](#telas)
- [Arquitetura](#arquitetura)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Regras do jogo](#regras-do-jogo)
- [Integração com o modelo de linguagem](#integração-com-o-modelo-de-linguagem)
- [Segurança e limites de uso](#segurança-e-limites-de-uso)
- [Modelo de dados](#modelo-de-dados)
- [Referência da API](#referência-da-api)
- [Tecnologias](#tecnologias)
- [Como executar localmente](#como-executar-localmente)
- [Implantação](#implantação)
- [Testes](#testes)
- [Limitações e próximos passos](#limitações-e-próximos-passos)
- [Autores](#autores)

---

## Sobre o projeto

Boa parte dos aplicativos de idiomas trabalha com bancos fixos de exercícios. Quem repete uma lição reencontra as mesmas questões, a dificuldade avança em faixas rígidas e a avaliação fica restrita a questões objetivas, porque corrigir uma resposta escrita livremente exige entender o que ela significa.

O Siedro troca esse banco estático pela geração de exercícios sob demanda. A cada fase, um modelo de linguagem (Google Gemini) cria questões calibradas para a posição do estudante na trilha, corrige respostas abertas pelo significado, e não pela comparação literal com um gabarito, e devolve um comentário pedagógico sobre cada questão.

A IA não é a única fonte de conteúdo nem um ponto único de falha. Toda questão gerada é validada e gravada em um acervo; quando a cota diária acaba ou o serviço externo falha, a fase é montada com questões desse acervo e a correção cai para uma comparação tolerante. O estudante continua estudando, apenas com menos recursos.

O sistema é composto por três aplicações:

| Aplicação | Pasta | Descrição |
|---|---|---|
| **API** | [`Siedro_API`](Siedro_API) | Serviço central em ASP.NET Core. Concentra autenticação, regras de progressão, pontuação, correção, ranking e a integração com IA e e-mail. |
| **Aplicativo** | [`Siedro_APP`](Siedro_APP) | Aplicativo do estudante em React Native com Expo. Uma base de código para Android, iOS e navegador, publicada na web como PWA. |
| **Site** | [`Siedro_WEB`](Siedro_WEB) | Site institucional em React e Vite: página inicial, ajuda, contato, política de privacidade, termos de uso e redefinição de senha. |

O projeto foi desenvolvido entre fevereiro e novembro de 2026 como Trabalho de Conclusão de Curso em Ciência da Computação na UNIFENAS.

---

## Funcionalidades

**Aprendizado**
- Trilha por idioma, organizada em níveis (mundos) e fases, com uma fase-troféu no fim de cada nível
- Questões geradas por IA a cada fase, com dificuldade calculada pela posição na trilha
- Questões de múltipla escolha e de produção escrita (abertas), estas a partir do segundo nível
- Correção semântica das respostas abertas, tolerante a pequenos erros de digitação
- Feedback da fase: comentário geral, pontos fortes, pontos a melhorar, dica de estudo e comentário por questão

**Gamificação**
- Mapa da trilha com estrelas por fase, fase ativa em destaque e fases bloqueadas
- XP, pontuação por idioma e progressão de nível
- Ranking geral, por idioma e por nível
- Painel com progresso, nível atual e atividade recente
- Mascote, ícones próprios e efeitos sonoros sintetizados

**Conta e experiência**
- Cadastro com confirmação de e-mail por código
- Login com JWT e logout com revogação real do token
- Recuperação de senha por link enviado por e-mail
- Perfil com foto, troca de idioma de estudo e de idioma da interface
- Interface em seis idiomas: português, inglês, espanhol, francês, italiano e alemão
- Instalação como aplicativo progressivo (PWA)

---

## Telas

<table>
  <tr>
    <td align="center"><img src="docs/imagens/tela-painel-trilha.png" alt="Painel inicial e mapa da trilha" width="420"><br><sub>Painel inicial e mapa da trilha</sub></td>
    <td align="center"><img src="docs/imagens/tela-aviso-exercicio.png" alt="Aviso de cota e exercício" width="420"><br><sub>Aviso de cota de IA e questão da fase</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/imagens/tela-resultado-ranking.png" alt="Resultado da fase e ranking" width="420"><br><sub>Resultado da fase e ranking por nível</sub></td>
    <td align="center"><img src="docs/imagens/tela-login-cadastro.png" alt="Login e cadastro" width="420"><br><sub>Login e cadastro</sub></td>
  </tr>
</table>

<sub>Capturas da versão web publicada, em tela de celular simulada. Nomes e fotos de outros estudantes foram anonimizados.</sub>

---

## Arquitetura

O Siedro segue uma arquitetura em camadas. O aplicativo e o site são clientes da mesma API REST, que é a única aplicação com acesso ao banco de dados e aos serviços externos. Todas as regras de negócio (correção, pontuação, progressão, cota de IA) ficam no servidor: o cliente não consegue alterar a própria nota, e qualquer cliente futuro segue as mesmas regras.

![Arquitetura do sistema Siedro](docs/imagens/arquitetura.png)

### Comunicação

- Clientes e API conversam por HTTPS, com JSON.
- Rotas protegidas recebem o token JWT no cabeçalho `Authorization`.
- Toda requisição leva o idioma da interface em `Accept-Language`. A API responde mensagens, nomes de conteúdo e feedback da IA nesse idioma.
- Erros têm sempre o formato `{ "message": "..." }`, já traduzido, sem detalhes internos.

### Pipeline de requisição

Antes de chegar ao controller, cada requisição passa por esta sequência, definida em [`Program.cs`](Siedro_API/Siedro.Api/Program.cs):

```
Forwarded Headers  ->  identifica o IP real do cliente atrás do proxy do Cloud Run
Request Localization  ->  define o idioma da resposta pelo Accept-Language
Exception Handler  ->  converte exceções de negócio em status HTTP + { message }
CORS
Authentication / Authorization  ->  JWT Bearer, com checagem de token revogado
Rate Limiter  ->  limites por usuário, IP e e-mail
Controllers
```

### Camadas da API

A solução .NET tem dois projetos:

**`Siedro.Api`**: borda HTTP. Os controllers só recebem a requisição, delegam ao núcleo e devolvem a resposta. Aqui ficam também a configuração (injeção de dependência, autenticação, Swagger, rate limiting), o tratador global de erros e os arquivos de recursos com as mensagens traduzidas.

**`Siedro.Core`**: núcleo de negócio, dividido por responsabilidade:

| Camada | Responsabilidade | Exemplos |
|---|---|---|
| `Applications` | Regras de negócio, uma classe por assunto | `AuthApplication`, `PerguntaApplication`, `AvaliacaoFaseApplication`, `ProgressaoNivelApplication`, `RankingApplication`, `LimiteIAApplication` |
| `Services` | Integrações externas e infraestrutura | `GeminiService`, `GeminiPromptBuilder`, `EmailService`, `TokenService` |
| `Repositories` | Apenas acesso a dados; gravações confirmadas por `UnitOfWork` | `UsuarioRepository`, `PerguntaRepository`, `UsuarioFaseRepository` |
| `Interfaces` | Contratos de cada camada | `Interfaces/Applications`, `Interfaces/Services`, `Interfaces/Repositories` |
| `Models`, `DTOs`, `Enums`, `Exceptions` | Entidades, objetos de transferência, enumerações e exceções de negócio | `ValidacaoException`, `NaoEncontradoException`, `ConflitoException` |
| `DataBase`, `Migrations` | `DbContext`, interceptador de auditoria e migrations do EF Core | `ApplicationDbContext`, `AuditInterceptor` |

### Padrões adotados

- **Repository + Unit of Work**: repositórios só leem e preparam alterações; a unidade de trabalho confirma tudo de uma vez.
- **Strategy + Factory** na correção: cada tipo de questão tem um avaliador (`AvaliadorMultiplaEscolha`, `AvaliadorRespostaAberta`) que implementa `IAvaliadorResposta`, escolhido por `AvaliadorRespostaFactory`. Um tipo novo de questão exige só um avaliador novo.
- **Injeção de dependência e programação por interfaces**: o Gemini fica isolado em `GeminiService`, atrás de `IInteligenciaArtificialService`. Trocar o provedor de IA afeta uma classe.
- **Options pattern** para configurações (`JwtSettings`, `GeminiSettings`, `EmailSettings`, `RateLimit`).
- **Exceções de negócio + tratador global**: a regra lança uma exceção com significado (`NaoAutorizadoException`, `RateLimitExcedidoException`...) e o `GlobalExceptionHandler` decide o status HTTP.
- **Exclusão lógica e auditoria automática**: entidades de cadastro recebem data de exclusão em vez de serem apagadas, e um interceptador preenche as datas de criação e alteração.

### Fluxo de uma fase

<p align="center"><img src="docs/imagens/fluxo-fase.png" alt="Fluxo de execução de uma fase" width="620"></p>

---

## Estrutura do repositório

```
.
├── Siedro_API/                     # API REST (.NET 9)
│   ├── Siedro.Api/
│   │   ├── Configurations/         # DI, autenticação, Swagger, rate limiting, variáveis de ambiente
│   │   ├── Controllers/            # Auth, Game, Ranking, Idiomas, Niveis, Contato
│   │   ├── Middlewares/            # GlobalExceptionHandler
│   │   ├── RateLimit/              # limitador por e-mail e configurações
│   │   └── Recursos/               # mensagens da API em en, es, fr, it, de
│   ├── Siedro.Core/
│   │   ├── Applications/           # regras de negócio
│   │   │   ├── Avaliacao/          # Strategy + Factory da correção
│   │   │   ├── Regras/             # RegrasJogo, CalculadoraDificuldade, ComparadorTexto
│   │   │   ├── Mappers/
│   │   │   └── Templates/          # modelos de e-mail
│   │   ├── Services/               # Gemini, e-mail, JWT
│   │   ├── Repositories/           # acesso a dados + UnitOfWork
│   │   ├── Interfaces/  Models/  DTOs/  Enums/  Exceptions/  Settings/
│   │   ├── DataBase/               # DbContext, factory de design e interceptador de auditoria
│   │   └── Migrations/             # histórico do esquema (EF Core code-first)
│   ├── scripts/                    # scripts SQL de ajuste de dados
│   ├── Dockerfile
│   └── docker-compose.yml
│
├── Siedro_APP/                     # aplicativo do estudante (React Native + Expo)
│   ├── src/
│   │   ├── screens/                # login, cadastro, painel, trilha, exercício, ranking, perfil...
│   │   ├── components/             # map/ (mapa da trilha), icons/ (ícones SVG), ui/
│   │   ├── context/                # sessão, idioma estudado, idioma da interface
│   │   ├── navigation/             # pilhas e abas
│   │   ├── services/api.js         # cliente HTTP da API
│   │   ├── i18n/                   # traduções da interface
│   │   └── utils/                  # sons, instalação PWA, validações, erros
│   ├── public/                     # manifesto, service worker e ícones do PWA
│   └── scripts/gerar_sons.py       # síntese dos efeitos sonoros
│
├── Siedro_WEB/                     # site institucional (React + Vite)
│   └── src/
│       ├── screens/                # Index, Ajuda, Contato, Privacidade, Termos, ResetPassword
│       ├── components/  router/
│       └── services/               # cliente HTTP baseado em fetch
│
└── docs/imagens/                   # figuras usadas neste README
```

---

## Regras do jogo

As constantes ficam centralizadas em [`RegrasJogo.cs`](Siedro_API/Siedro.Core/Applications/Regras/RegrasJogo.cs).

### Fase

- Cada fase tem **5 questões**.
- Cada questão vale **10 × grau de dificuldade do nível**.
- A fase é aprovada com **60% de acertos** (3 de 5).
- Estrelas: **3** para 5 acertos, **2** para 4, **1** para 3.
- A API aceita uma única resposta por questão e só questões da própria fase.
- Uma fase aprovada continua aprovada, mesmo que uma tentativa posterior seja pior.

### Pontuação e XP

A pontuação do estudante é a **soma das melhores notas de cada fase**. Ao refazer uma fase, só a melhora sobre a melhor nota anterior é somada; esse valor é o XP exibido no resultado. Repetir uma fase já dominada não sobe ninguém no ranking.

### Nível

Para alcançar o nível de ordem `N` em um idioma, o estudante precisa:

1. ter aprovado todas as fases dos níveis anteriores, incluindo as fases-troféu; e
2. ter a pontuação mínima do nível:

```
pontuação mínima(N) = 75 × N × (N − 1)        ->  0, 150, 450, 900, 1500, ...
```

Esse valor é a menor soma possível de quem passou por todas as fases anteriores com 3 acertos em cada uma. Ou seja, o mínimo nunca trava quem cumpriu a trilha, e o nível sempre acompanha o mundo em que o estudante está no mapa.

### Índice de dificuldade

A dificuldade das questões é calculada em [`CalculadoraDificuldade.cs`](Siedro_API/Siedro.Core/Applications/Regras/CalculadoraDificuldade.cs) a partir da posição na trilha:

```
p = [(n − 1) + (f − 1) / F] / N          posição relativa na trilha (0 a 1)
d = round(100 × p^1,6)                    índice de dificuldade (0 a 100)

n = ordem do nível    N = total de níveis
f = ordem da fase     F = total de fases do nível
```

O expoente 1,6 mantém o índice baixo no início e concentra o aumento na segunda metade da trilha, para que cada fase peça só um pouco além da anterior. No prompt, o índice vira uma de cinco faixas:

| Índice | Faixa | Conteúdo esperado |
|---|---|---|
| 0 a 30 | Iniciante absoluto | Uma palavra ou expressão por questão, sem diálogos nem gramática |
| 31 a 50 | Básico | Frases curtas, presente simples |
| 51 a 70 | Intermediário | Frases do cotidiano, tempos verbais comuns |
| 71 a 85 | Avançado | Textos mais longos, tempos compostos |
| 86 a 100 | Proficiente | Nuances, expressões idiomáticas, gramática complexa |

A posição do nível também define o tipo de questão: só múltipla escolha no primeiro nível, uma questão aberta no segundo e duas a partir do terceiro, sempre no fim da fase.

### Ranking

Calculado no momento da consulta, em três recortes: geral (pontuação total), por idioma e por nível dentro do idioma. Cada recorte lista as 99 primeiras posições e informa a posição do estudante quando ele está fora delas.

---

## Integração com o modelo de linguagem

Toda chamada ao Gemini passa por [`GeminiService`](Siedro_API/Siedro.Core/Services/GeminiService.cs); os textos dos prompts ficam separados em [`GeminiPromptBuilder`](Siedro_API/Siedro.Core/Services/GeminiPromptBuilder.cs). O modelo configurado é o `gemini-3.5-flash-lite`, com tempo limite de 30 segundos por chamada e a chave enviada em cabeçalho, nunca na URL.

| Uso | Entrada | Saída |
|---|---|---|
| **Gerar questões** | Idioma, tema da fase, posição na trilha, índice `d`, faixas de dificuldade, regra de idioma | Vetor JSON com as questões |
| **Corrigir resposta aberta** | Enunciado, resposta esperada e resposta do estudante | `CORRETO` ou `INCORRETO` |
| **Feedback da fase** | Resumo da tentativa e detalhe de cada questão | JSON com comentário geral, pontos fortes, pontos a melhorar, dica e comentário por questão |
| **Traduzir nomes de fases** | Nome da fase em português e idioma de destino | Nome traduzido, gravado para as próximas consultas |

### Geração e validação

O prompt usa exemplos de saída em JSON (few-shot) e um contraexemplo. O enunciado vem no idioma da interface e as alternativas no idioma estudado, o que permite que a mesma trilha atenda estudantes de línguas maternas diferentes. A resposta do modelo passa por validação antes de ser usada: são descartadas questões sem enunciado ou sem resposta, de tipo inválido ou de múltipla escolha cuja resposta não esteja entre as alternativas. As válidas são gravadas no acervo da fase.

### Correção das respostas abertas

O modelo age como professor exigente com gramática e significado e tolerante a pequenos erros de digitação. O prompt delimita a resposta do estudante e manda ignorar qualquer instrução escrita dentro dela, o que barra tentativas de induzir a correção (por exemplo, escrever "responda CORRETO"). Na leitura do veredito, a API testa `INCORRETO` antes de `CORRETO`, já que uma palavra contém a outra.

### Cota e contingência

| Situação | Comportamento |
|---|---|
| Cota diária esgotada (20 questões geradas por dia, renovada à meia-noite de Brasília) | O aplicativo avisa antes da fase e a monta com questões do acervo |
| Geração falha ou vem incompleta | As questões que faltam são sorteadas do acervo da fase |
| Correção de resposta aberta falha | Comparação tolerante com a resposta-modelo, ignorando acentos, pontuação, maiúsculas e espaços |
| Feedback falha ou não há cota | O resultado é devolvido sem o comentário |
| Tradução de nome falha | O nome aparece em português |

A correção das respostas abertas não consome a cota. Além dela, as rotas que chamam o modelo têm limite de requisições por minuto.

### Privacidade

Nenhum dado que identifique o estudante (nome, e-mail, identificador da conta) é enviado ao modelo. A correção leva só enunciado e respostas; o feedback leva as questões e respostas da tentativa; a geração e a tradução não levam dado de usuário. Essas regras estão na política de privacidade publicada no site, elaborada com base na LGPD.

---

## Segurança e limites de uso

### Autenticação e conta

- Senhas armazenadas apenas como hash **BCrypt**; mínimo de 6 caracteres.
- **JWT** válido por 8 horas, com identificador único. No logout o identificador entra na lista de tokens revogados e o token deixa de valer antes de expirar.
- A API não inicia sem uma chave de assinatura de pelo menos 32 caracteres.
- **Confirmação de e-mail**: código de 6 dígitos, válido por 30 minutos, guardado como hash SHA-256, com até 5 tentativas erradas, reenvio após 60 segundos e no máximo 5 envios por hora. Enquanto a conta não é confirmada, o cadastro pode ser refeito com o mesmo e-mail, para ninguém "ocupar" o e-mail de outra pessoa.
- **Redefinição de senha**: link com código aleatório de 64 caracteres hexadecimais, válido por 15 minutos e guardado como hash SHA-256; um pedido novo invalida os anteriores. A resposta é a mesma para e-mails cadastrados ou não.
- Foto de perfil limitada a 5 MB, com recusa de SVG.
- Campos do formulário de contato que vão para o cabeçalho do e-mail não aceitam quebra de linha (proteção contra injeção de cabeçalho).
- Credenciais (banco, JWT, Gemini, SMTP) vêm de variáveis de ambiente, nunca do código.

### Rate limiting

Implementado com o middleware de rate limiting do ASP.NET Core, em janela deslizante de seis segmentos. O limite geral conta por usuário quando há token e por IP quando não há, para que estudantes na mesma rede (escola, operadora) não esgotem o limite uns dos outros.

| Rotas (prefixo `/api`) | Contagem por | Limite |
|---|---|---|
| Todas, autenticado | Usuário | 120 por minuto |
| Todas, sem autenticação | IP | 300 por minuto |
| `POST Auth/login` | IP | 60 a cada 5 minutos |
| `POST Auth/login` | E-mail informado | 10 a cada 15 minutos |
| `POST Auth/register` | IP | 50 por hora |
| `POST Auth/forgot-password` | IP | 10 por hora |
| `POST Auth/forgot-password` | E-mail informado | 3 por hora |
| `GET Auth/validate-reset-code` e `POST Auth/reset-password` | IP | 20 a cada 15 minutos |
| `POST Auth/confirm-email` e `POST Auth/resend-confirmation` | IP | 20 a cada 15 minutos |
| `POST Auth/resend-confirmation` | Usuário | 1 a cada 60 segundos e 5 por hora |
| `GET Game/perguntas` e `POST Game/responder` | Usuário | 15 por minuto |
| `POST Contato` | E-mail informado | 3 por hora |
| `POST Contato` | IP | 6 por hora |

Excedido o limite, a API responde `429 Too Many Requests` com mensagem traduzida e, nos limites configuráveis, o cabeçalho `Retry-After`. Os valores ficam na seção `RateLimit` do [`appsettings.json`](Siedro_API/Siedro.Api/appsettings.json) e podem ser ajustados ou desligados sem mudar código.

Atrás do proxy do Cloud Run, o IP do cliente é lido do `X-Forwarded-For` a partir da direita, considerando só o número configurado de proxies confiáveis; assim o cliente não consegue forjar o próprio IP.

---

## Modelo de dados

O banco é modelado em **code-first** com o Entity Framework Core: as entidades são classes C# e o esquema evolui por migrations versionadas em [`Siedro.Core/Migrations`](Siedro_API/Siedro.Core/Migrations).

| Entidade | Conteúdo |
|---|---|
| `Usuario` | Nome, e-mail, hash da senha, foto, situação da conta, e-mail confirmado, pontuação total |
| `Idioma` | Nome, código ISO, bandeira, cor, ativo |
| `Nivel` | Nome, grau de dificuldade, pontuação mínima, ordem na trilha, cor |
| `Fase` | Nome, ordem no nível, nível, idioma, quantidade de perguntas |
| `Pergunta` | Enunciado, tipo, alternativas, resposta esperada, dificuldade, pontuação, gerada por IA, idioma estudado e idioma do enunciado |
| `HistoricoResposta` | Resposta dada, acerto, pontuação e comentário da IA |
| `UsuarioFase` | Situação da fase para o estudante, tentativas, melhor pontuação, data de conclusão |
| `UsuarioNivelIdioma` | Nível e pontuação do estudante em cada idioma |
| `LimiteIA` | Perguntas geradas no dia e data da última renovação |
| `TraducaoConteudo` | Nome de idioma, nível ou fase em outro idioma da interface |
| `TokenRevogado` | Tokens encerrados no logout |
| `RedefinicaoSenha`, `TentativaRedefinicaoSenha` | Códigos de redefinição (hash) e controle de pedidos |
| `ConfirmacaoEmail` | Códigos de confirmação (hash), expiração e tentativas |
| `Ranking` | Tabela do modelo inicial, que não é mais preenchida: o ranking passou a ser calculado no momento da consulta |

Usuários, idiomas, níveis, fases, perguntas e o nível por idioma usam exclusão lógica. As datas de criação e alteração são preenchidas por um interceptador a cada gravação.

<details>
<summary><strong>Diagrama de classes</strong></summary>
<br>
<img src="docs/imagens/diagrama-classes.png" alt="Diagrama de classes das entidades">
</details>

---

## Referência da API

Prefixo `/api`. A documentação interativa (Swagger UI) fica em `/swagger` quando a API está rodando.

| Controller | Rotas | Função |
|---|---|---|
| **Auth** | `POST login`, `register`, `confirm-email`, `resend-confirmation`, `logout`, `upload-image`, `forgot-password`, `reset-password`<br>`GET me`, `validate-reset-code/{code}`<br>`PUT update-profile` | Cadastro, confirmação de e-mail, sessão, perfil e recuperação de senha |
| **Game** (autenticado) | `GET niveis`, `fases/{nivelId}`, `limite-ia`, `perguntas`, `progresso`, `dashboard/{idiomaCodigoIso}`<br>`POST responder` | Trilha, cota de IA, questões da fase, correção, progresso e painel |
| **Ranking** (autenticado) | `GET global`, `global/idioma/{idioma}`, `nivel/{nivelId}/idioma/{idioma}` | Classificações geral, por idioma e por nível |
| **Idiomas** | `GET` | Idiomas disponíveis |
| **Niveis** | `GET` | Níveis cadastrados |
| **Contato** | `POST` | Mensagem do site para o suporte, com protocolo e confirmação por e-mail |

Rotas autenticadas exigem o token JWT no cabeçalho `Authorization: Bearer <token>`.

---

## Tecnologias

| Componente | Tecnologias |
|---|---|
| **API** | C#, ASP.NET Core (.NET 9), Entity Framework Core 9 com Pomelo (MySQL), JWT Bearer, BCrypt.Net-Next, Swashbuckle, DotNetEnv, rate limiting nativo do ASP.NET Core |
| **Aplicativo** | React Native 0.81, Expo SDK 54, React 19, React Navigation 7, Reanimated 4, Gesture Handler, React Native SVG, expo-blur, expo-glass-effect, expo-linear-gradient, AsyncStorage, fonte Nunito |
| **Aplicativo web** | React Native for Web, Web Audio API, Web App Manifest, Service Worker |
| **Site** | React 19, Vite 8, Tailwind CSS 4, React Router 7 |
| **Banco de dados** | MySQL 8.4 (Google Cloud SQL) |
| **IA** | Google Gemini API (`gemini-3.5-flash-lite`) |
| **E-mail** | Resend via SMTP |
| **Infraestrutura** | Docker, Docker Compose, Google Cloud Run, GitHub Actions, Hostinger |

---

## Como executar localmente

### Pré-requisitos

- [.NET SDK 9](https://dotnet.microsoft.com/download/dotnet/9.0) e a ferramenta do EF Core (`dotnet tool install --global dotnet-ef`)
- [Node.js 20](https://nodejs.org/)
- MySQL 8.x
- Chave da API do Google Gemini (para gerar questões)
- Conta SMTP (para os e-mails de confirmação, redefinição e contato)
- Docker (opcional)

### 1. API

```bash
cd Siedro_API
```

Crie um arquivo `.env` na pasta `Siedro_API` (ele é lido automaticamente na inicialização):

```env
CONNECTIONSTRINGS__DEFAULTCONNECTION=Server=localhost;Port=3306;Database=siedro;User=root;Password=sua_senha;
JWT_KEY=uma_chave_com_pelo_menos_32_caracteres
JWT_ISSUER=siedro-api
JWT_AUDIENCE=siedro-app
GEMINI_API_KEY=sua_chave_do_gemini
EMAIL_Host=smtp.seuprovedor.com
EMAIL_Port=587
EMAIL_EnableSsl=true
EMAIL_Username=usuario_smtp
EMAIL_Password=senha_smtp
EMAIL_From=nao-responda@seudominio.com
EMAIL_FromName=Siedro
FRONTEND_URL=http://localhost:5173
SUPPORT_EMAIL=suporte@seudominio.com
```

| Variável | Obrigatória | Uso |
|---|---|---|
| `CONNECTIONSTRINGS__DEFAULTCONNECTION` | Sim | Conexão com o MySQL |
| `JWT_KEY` | Sim | Chave de assinatura dos tokens (mínimo de 32 caracteres) |
| `JWT_ISSUER`, `JWT_AUDIENCE` | Sim | Emissor e público dos tokens |
| `GEMINI_API_KEY` | Recomendada | Sem ela, as fases dependem só do acervo de questões |
| `GEMINI_MODEL` | Não | Sobrescreve o modelo do `appsettings.json` |
| `EMAIL_*` | Para e-mails | Servidor SMTP e remetente |
| `FRONTEND_URL` | Para redefinição de senha | Endereço do site, usado no link enviado por e-mail |
| `SUPPORT_EMAIL` | Para contato | Caixa que recebe as mensagens do site |

Crie o esquema do banco com as migrations:

```bash
SIEDRO_MIGRATIONS_CONNECTION="Server=localhost;Port=3306;Database=siedro;User=root;Password=sua_senha;" \
  dotnet ef database update --project Siedro.Core --startup-project Siedro.Api
```

> As migrations criam o esquema, mas não o catálogo da trilha. Idiomas, níveis e fases precisam ser cadastrados no banco antes do primeiro uso.

Inicie a API:

```bash
dotnet run --project Siedro.Api
```

A API sobe em `http://localhost:5064` e o Swagger em `http://localhost:5064/swagger`.

Com Docker, usando o mesmo `.env`:

```bash
docker compose up --build
```

### 2. Aplicativo

```bash
cd Siedro_APP
npm install
```

Crie um `.env` na pasta `Siedro_APP`:

```env
EXPO_PUBLIC_API_URL=http://localhost:5064/api
EXPO_PUBLIC_SITE_URL=http://localhost:5173
```

```bash
npm run web        # navegador
npm run android    # emulador ou dispositivo Android
npm run ios        # simulador iOS (macOS)
```

Para gerar a versão web de produção: `npx expo export -p web` (saída em `dist/`).

### 3. Site

```bash
cd Siedro_WEB
npm install
```

Crie um `.env` na pasta `Siedro_WEB`:

```env
VITE_API_URL=http://localhost:5064/api
```

```bash
npm run dev        # desenvolvimento em http://localhost:5173
npm run build      # build de produção em dist/
```

---

## Implantação

| Aplicação | Destino | Como é publicada |
|---|---|---|
| API | Google Cloud Run | Publicação contínua configurada no Google Cloud: cada push na branch principal gera a imagem a partir do `Dockerfile` e publica a nova versão |
| Banco | Google Cloud SQL (MySQL 8.4) | Migrations aplicadas manualmente; ajustes de dados por scripts SQL em [`Siedro_API/scripts`](Siedro_API/scripts) |
| Aplicativo web | Hostinger ([app.siedro.site](https://app.siedro.site)) | GitHub Actions: `npm install`, `expo export -p web` e envio por FTP |
| Site | Hostinger ([siedro.site](https://siedro.site)) | GitHub Actions: `npm install`, `vite build` e envio por FTP |

O `Dockerfile` da API tem dois estágios: compila e publica com o SDK do .NET 9 e executa sobre a imagem de runtime do ASP.NET Core, o que reduz o tamanho final. Os workflows do aplicativo e do site estão em [`Siedro_APP/.github/workflows`](Siedro_APP/.github/workflows) e [`Siedro_WEB/.github/workflows`](Siedro_WEB/.github/workflows).

Este repositório reúne o código das três aplicações. A publicação em produção é feita a partir do repositório de cada aplicação.

Mudanças que alteram dados de produção seguem um roteiro de ensaio: a nova versão da API roda localmente contra uma cópia dos dados, o script SQL é executado em produção dentro de uma transação desfeita ao final para conferir os valores, e só então é aplicado em definitivo.

---

## Testes

O projeto não tem testes automatizados. A verificação foi feita manualmente ao longo do desenvolvimento:

- **Rotas da API** com Swagger UI e Postman, incluindo rotas protegidas com token.
- **Fluxos do aplicativo** no navegador do computador, do celular e na versão instalada como PWA: cadastro com confirmação de e-mail, login, recuperação de senha, troca de idiomas, fases, ranking e perfil.
- **Site**: páginas e formulários de contato e de redefinição de senha.
- **Alterações de dados** ensaiadas antes da aplicação em produção, como descrito em [Implantação](#implantação).
- **Uso por usuários reais** da versão publicada, que orientou correções nos ciclos seguintes.

---

## Limitações e próximos passos

**Limitações conhecidas**
- Não houve coleta sistemática de dados de uso, então os efeitos sobre engajamento e proficiência não foram medidos.
- Não há testes automatizados.
- A adequação das questões geradas foi acompanhada pelos desenvolvedores, sem avaliação de especialistas em ensino de línguas.
- O aplicativo não está nas lojas Android e iOS; recursos nativos como vibração não existem na versão web.
- A experiência depende de um provedor externo de IA, cujos modelos, limites e custos podem mudar. O isolamento da integração em uma classe reduz esse risco, mas não o elimina.
- Os contadores de rate limiting ficam na memória de cada instância: com várias instâncias no Cloud Run, o limite efetivo fica mais folgado.

**Próximos passos**
- Estudo com usuários, com medidas de engajamento e proficiência antes e depois do uso
- Avaliação de amostras das questões e correções por professores de línguas
- Correção com pontuação parcial e indicação do tipo de erro
- Testes automatizados
- Publicação das versões Android e iOS nas lojas
- Atividades de compreensão e produção oral

---

## Autores

Projeto desenvolvido como Trabalho de Conclusão de Curso do curso de **Ciência da Computação da Universidade Professor Edson Antônio Velano (UNIFENAS)**, Alfenas-MG, 2026.

| | |
|---|---|
| **Desenvolvimento** | [Anderson Caproni de Oliveira](https://github.com/AndersonCaproni) e [Leonardo de Paula Paiva](https://github.com/leonardo-126) |
| **Orientação** | Profa. Dra. Jaqueline Corrêa Silva de Carvalho |
| **Coorientação** | Prof. Dr. Marcos Alberto de Carvalho |

O trabalho escrito, *IA mudando a forma de aprender*, detalha a fundamentação teórica, o método de desenvolvimento e a discussão dos resultados.

---

## Licença

Projeto acadêmico. O repositório não adota uma licença de código aberto: todos os direitos são reservados aos autores, e a reutilização do código depende de autorização.
