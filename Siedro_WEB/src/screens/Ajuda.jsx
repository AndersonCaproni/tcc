import { useMemo, useState } from "react";
import PageLayout from "../components/PageLayout";

const INSTALL_URL = "https://app.siedro.site/instalar/";

const CATEGORIAS = [
  { id: "todos", icone: "📚", titulo: "Todos" },
  { id: "inicio", icone: "🚀", titulo: "Primeiros passos" },
  { id: "conta", icone: "🔐", titulo: "Conta e acesso" },
  { id: "aprendizado", icone: "🧠", titulo: "Aprendizado e IA" },
  { id: "pontuacao", icone: "🏆", titulo: "Pontuação e ranking" },
  { id: "dados", icone: "🛡️", titulo: "Privacidade e dados" },
];

const PERGUNTAS = [
  {
    id: "gratuito",
    categoria: "inicio",
    pergunta: "O Siedro é gratuito?",
    resposta: (
      <>
        <p>
          Sim. Todas as funcionalidades — exercícios gerados por IA, feedback
          personalizado, roadmap de fases, XP e ranking — são gratuitas e não
          exigem cartão de crédito.
        </p>
      </>
    ),
  },
  {
    id: "instalar",
    categoria: "inicio",
    pergunta: "Como instalo o Siedro no meu celular?",
    resposta: (
      <>
        <p>
          O Siedro é um aplicativo web progressivo (PWA): ele é instalado direto
          pelo navegador, sem passar por loja de aplicativos.
        </p>
        <ol>
          <li>
            Acesse{" "}
            <a href={INSTALL_URL} target="_blank" rel="noopener noreferrer">
              app.siedro.site/instalar
            </a>{" "}
            pelo navegador do seu celular.
          </li>
          <li>Toque em "Instalar" quando o navegador oferecer a opção.</li>
          <li>O ícone do Siedro aparece na sua tela inicial.</li>
        </ol>
        <p>
          A instalação só pode ser oferecida pelo próprio domínio do app, por
          isso o botão desta página leva você até lá antes de instalar.
        </p>
      </>
    ),
  },
  {
    id: "idiomas",
    categoria: "inicio",
    pergunta: "Quais idiomas posso aprender?",
    resposta: (
      <>
        <p>
          Atualmente o Siedro oferece <strong>Inglês</strong>,{" "}
          <strong>Espanhol</strong>, <strong>Francês</strong>,{" "}
          <strong>Italiano</strong>, <strong>Alemão</strong> e{" "}
          <strong>Português</strong>.
        </p>
        <p>
          Você pode estudar mais de um idioma ao mesmo tempo: seu nível, XP e
          progresso são contabilizados separadamente para cada um.
        </p>
      </>
    ),
  },
  {
    id: "criar-conta",
    categoria: "inicio",
    pergunta: "Preciso criar uma conta para usar?",
    resposta: (
      <p>
        Sim. A conta é o que permite salvar seu progresso nas fases, acumular XP
        e participar do ranking. O cadastro pede apenas nome, email e senha.
      </p>
    ),
  },
  {
    id: "esqueci-senha",
    categoria: "conta",
    pergunta: "Esqueci minha senha. Como recupero o acesso?",
    resposta: (
      <>
        <p>
          Na tela de login, toque em "Esqueci minha senha" e informe o email
          cadastrado. Enviamos um código de 6 dígitos junto com um link direto
          para a redefinição.
        </p>
        <ul>
          <li>
            O código <strong>expira em 15 minutos</strong>.
          </li>
          <li>Pedir um novo código invalida automaticamente o anterior.</li>
          <li>
            Você pode solicitar no máximo <strong>3 códigos por hora</strong>{" "}
            para o mesmo email.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "email-nao-chegou",
    categoria: "conta",
    pergunta: "Pedi a redefinição de senha e o email não chegou",
    resposta: (
      <>
        <p>Antes de pedir de novo, confira nesta ordem:</p>
        <ul>
          <li>A caixa de spam / lixo eletrônico e a aba "Promoções".</li>
          <li>Se o email digitado é exatamente o mesmo do cadastro.</li>
          <li>
            Se você já pediu 3 vezes na última hora — nesse caso é preciso
            aguardar antes de uma nova tentativa.
          </li>
        </ul>
        <p>
          Por segurança, a mensagem de confirmação é sempre a mesma, exista ou
          não uma conta com aquele email. Isso impede que terceiros descubram
          quais emails estão cadastrados.
        </p>
      </>
    ),
  },
  {
    id: "bloqueio",
    categoria: "conta",
    pergunta: 'Apareceu "Acesso temporariamente bloqueado". E agora?',
    resposta: (
      <>
        <p>
          Esse bloqueio acontece após <strong>3 tentativas</strong> com um código
          de redefinição inválido ou expirado. Ele é temporário e dura{" "}
          <strong>1 hora</strong>.
        </p>
        <p>
          A página de bloqueio mostra um contador com o tempo restante. Quando
          ele zera, basta solicitar um novo código e continuar normalmente — sua
          senha atual não foi alterada.
        </p>
      </>
    ),
  },
  {
    id: "alterar-perfil",
    categoria: "conta",
    pergunta: "Como altero meu nome ou minha foto de perfil?",
    resposta: (
      <p>
        Abra o app, vá até a tela de perfil e edite os campos desejados. Nome,
        email e foto podem ser alterados a qualquer momento, e a mudança vale
        também para o ranking.
      </p>
    ),
  },
  {
    id: "excluir-conta",
    categoria: "conta",
    pergunta: "Como excluo minha conta e meus dados?",
    resposta: (
      <>
        <p>
          A exclusão é feita mediante solicitação. Envie um pedido pela{" "}
          <a href="/contato?tipo=conta">página de contato</a> escolhendo o
          assunto <strong>"Minha conta"</strong>, usando o mesmo email do
          cadastro.
        </p>
        <p>
          Confirmamos a solicitação por email e concluímos a exclusão em até 30
          dias. Detalhes sobre o que é apagado estão na{" "}
          <a href="/privacidade">Política de Privacidade</a>.
        </p>
      </>
    ),
  },
  {
    id: "como-ia-funciona",
    categoria: "aprendizado",
    pergunta: "Como a inteligência artificial é usada nos exercícios?",
    resposta: (
      <>
        <p>A IA atua em dois momentos:</p>
        <ul>
          <li>
            <strong>Gerando os exercícios</strong> — as perguntas de cada fase
            são criadas de acordo com o idioma e o nível em que você está.
          </li>
          <li>
            <strong>Corrigindo respostas abertas</strong> — nas questões
            dissertativas, sua resposta é comparada com a resposta esperada e
            recebe um feedback explicando o acerto ou o erro.
          </li>
        </ul>
        <p>
          Questões de múltipla escolha são corrigidas localmente, sem uso de IA.
        </p>
      </>
    ),
  },
  {
    id: "ia-errou",
    categoria: "aprendizado",
    pergunta: "A IA corrigiu minha resposta errado. O que faço?",
    resposta: (
      <>
        <p>
          A correção é rígida com gramática e semântica, mas tolerante com
          pequenos erros de digitação. Ainda assim ela pode errar — sobretudo em
          respostas válidas que fogem do formato esperado.
        </p>
        <p>
          Se isso acontecer, nos avise pela{" "}
          <a href="/contato?tipo=bug">página de contato</a> com o assunto{" "}
          <strong>"Reportar um bug"</strong>. Inclua a pergunta, a resposta que
          você deu e o feedback que recebeu — é o que precisamos para ajustar.
        </p>
      </>
    ),
  },
  {
    id: "limite-diario",
    categoria: "aprendizado",
    pergunta: "Existe limite de exercícios por dia?",
    resposta: (
      <p>
        Há um limite diário para a geração de novas perguntas por IA, que existe
        para manter a plataforma gratuita e sustentável. Ao atingi-lo, você
        continua podendo revisar e refazer fases já liberadas, e o limite é
        renovado no dia seguinte.
      </p>
    ),
  },
  {
    id: "fases",
    categoria: "aprendizado",
    pergunta: "Como funcionam as fases e os níveis?",
    resposta: (
      <>
        <p>
          Cada idioma tem um roadmap visual dividido em níveis, e cada nível
          contém fases progressivas. Ao concluir uma fase você libera a próxima.
        </p>
        <p>
          O progresso é independente por idioma: estar avançado em inglês não
          libera fases em francês.
        </p>
      </>
    ),
  },
  {
    id: "xp",
    categoria: "pontuacao",
    pergunta: "Como ganho XP?",
    resposta: (
      <>
        <p>
          Você ganha XP a cada resposta correta. Concluir uma fase inteira soma a
          pontuação de todas as questões acertadas nela.
        </p>
        <p>
          O XP alimenta sua pontuação total, que é o que define sua posição no
          ranking.
        </p>
      </>
    ),
  },
  {
    id: "ranking",
    categoria: "pontuacao",
    pergunta: "Como funciona o ranking?",
    resposta: (
      <p>
        O ranking ordena os estudantes pela pontuação total acumulada. Aparecem
        seu nome e sua foto de perfil — se preferir não ser identificado, troque
        o nome exibido e a imagem nas configurações do perfil.
      </p>
    ),
  },
  {
    id: "dados-coletados",
    categoria: "dados",
    pergunta: "Quais dados o Siedro coleta sobre mim?",
    resposta: (
      <>
        <p>
          Nome, email, senha (armazenada apenas como hash, nunca em texto
          legível), foto de perfil opcional, suas respostas aos exercícios e seu
          progresso de aprendizado.
        </p>
        <p>
          A lista completa, com finalidade e prazo de guarda de cada item, está
          na <a href="/privacidade">Política de Privacidade</a>.
        </p>
      </>
    ),
  },
  {
    id: "respostas-ia",
    categoria: "dados",
    pergunta: "Minhas respostas são enviadas para uma IA de terceiros?",
    resposta: (
      <>
        <p>
          Sim, e é importante que você saiba: nas questões abertas, o texto da
          sua resposta é enviado ao <strong>Google Gemini</strong> para ser
          avaliado. O envio contém a pergunta, a resposta esperada e o que você
          escreveu — <strong>sem</strong> seu nome, email ou identificador de
          conta.
        </p>
        <p>
          Por isso, evite escrever informações pessoais ou sensíveis dentro das
          respostas dos exercícios.
        </p>
      </>
    ),
  },
];

const normalizar = (texto) =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const Ajuda = () => {
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("todos");
  const [abertas, setAbertas] = useState(() => new Set());

  const resultados = useMemo(() => {
    const termo = normalizar(busca.trim());

    return PERGUNTAS.filter((item) => {
      const casaCategoria = categoria === "todos" || item.categoria === categoria;
      if (!casaCategoria) return false;
      if (!termo) return true;
      return normalizar(item.pergunta).includes(termo);
    });
  }, [busca, categoria]);

  const alternar = (id) => {
    setAbertas((atual) => {
      const proximo = new Set(atual);
      if (proximo.has(id)) proximo.delete(id);
      else proximo.add(id);
      return proximo;
    });
  };

  return (
    <PageLayout>
      <section className="ajuda-hero">
        <div className="ajuda-hero-orb"></div>
        <div className="ajuda-hero-content animate-fade-up">
          <span className="section-badge">CENTRAL DE AJUDA</span>
          <h1 className="ajuda-hero-title">Como podemos ajudar?</h1>
          <p className="ajuda-hero-subtitle">
            Respostas para as dúvidas mais comuns sobre conta, exercícios,
            inteligência artificial e seus dados.
          </p>

          <div className="ajuda-search">
            <svg
              className="ajuda-search-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="search"
              className="ajuda-search-input"
              placeholder="Busque por uma dúvida (ex: senha, ranking, IA)"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              aria-label="Buscar na central de ajuda"
            />
            {busca && (
              <button
                type="button"
                className="ajuda-search-clear"
                onClick={() => setBusca("")}
                aria-label="Limpar busca"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="ajuda-body">
        <div className="ajuda-categorias">
          {CATEGORIAS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`ajuda-categoria ${categoria === item.id ? "ativa" : ""}`}
              onClick={() => setCategoria(item.id)}
            >
              <span>{item.icone}</span>
              {item.titulo}
            </button>
          ))}
        </div>

        {resultados.length > 0 ? (
          <div className="ajuda-faq">
            {resultados.map((item) => {
              const aberta = abertas.has(item.id);
              return (
                <div
                  key={item.id}
                  className={`ajuda-item ${aberta ? "aberta" : ""}`}
                >
                  <button
                    type="button"
                    className="ajuda-item-pergunta"
                    onClick={() => alternar(item.id)}
                    aria-expanded={aberta}
                  >
                    <span>{item.pergunta}</span>
                    <svg
                      className="ajuda-item-chevron"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                  {aberta && (
                    <div className="ajuda-item-resposta">{item.resposta}</div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="ajuda-vazio">
            <span className="ajuda-vazio-icone">🔍</span>
            <h3>Nenhum resultado para "{busca}"</h3>
            <p>
              Tente outras palavras ou fale direto com a nossa equipe — a gente
              responde por email em até 2 dias úteis.
            </p>
            <a href="/contato" className="btn btn-primary btn-lg">
              Enviar uma mensagem
            </a>
          </div>
        )}

        <div className="ajuda-cta">
          <div className="ajuda-cta-texto">
            <h2>Não encontrou o que procurava?</h2>
            <p>
              Fale com a gente. Se for um bug, conte o que você estava fazendo e
              o que aconteceu — assim conseguimos corrigir mais rápido.
            </p>
          </div>
          <div className="ajuda-cta-acoes">
            <a href="/contato?tipo=bug" className="btn btn-primary btn-lg">
              Reportar um bug
              <svg
                className="btn-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </a>
            <a href="/contato" className="btn btn-outline btn-lg">
              Enviar uma mensagem
            </a>
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default Ajuda;
