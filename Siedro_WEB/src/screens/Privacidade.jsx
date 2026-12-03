import DocPage from "../components/DocPage";

const SECOES = [
  {
    id: "quem-somos",
    titulo: "Quem somos e o que esta política cobre",
    conteudo: (
      <>
        <p>
          O <strong>Siedro</strong> é uma plataforma de aprendizado de idiomas
          apoiada por inteligência artificial. Esta Política de Privacidade
          explica quais dados pessoais coletamos, por que coletamos, com quem
          compartilhamos e quais são os seus direitos, nos termos da{" "}
          <strong>Lei nº 13.709/2018 (LGPD)</strong>.
        </p>
        <p>
          Ela se aplica ao site <strong>siedro.site</strong> e ao aplicativo em{" "}
          <strong>app.siedro.site</strong>. Ao criar uma conta e usar a
          plataforma, você declara ter lido e compreendido este documento.
        </p>
        <div className="doc-nota">
          <strong>Contato do controlador:</strong> pedidos relacionados a dados
          pessoais devem ser enviados pela{" "}
          <a href="/contato?tipo=conta">página de contato</a>, com o assunto
          "Minha conta".
        </div>
      </>
    ),
  },
  {
    id: "dados-coletados",
    titulo: "Quais dados coletamos",
    conteudo: (
      <>
        <p>
          Coletamos apenas o necessário para o funcionamento da plataforma. Nada
          além disto é solicitado:
        </p>

        <div className="doc-tabela-wrapper">
          <table className="doc-tabela">
            <thead>
              <tr>
                <th>Dado</th>
                <th>Origem</th>
                <th>Para que usamos</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Nome</td>
                <td>Você, no cadastro</td>
                <td>Identificar sua conta e exibir no ranking</td>
              </tr>
              <tr>
                <td>Email</td>
                <td>Você, no cadastro</td>
                <td>Login, redefinição de senha e comunicação de suporte</td>
              </tr>
              <tr>
                <td>Senha</td>
                <td>Você, no cadastro</td>
                <td>
                  Autenticação. Guardamos apenas o <em>hash</em> (BCrypt) —
                  nunca a senha em texto legível
                </td>
              </tr>
              <tr>
                <td>Foto de perfil</td>
                <td>Você, opcionalmente</td>
                <td>Personalizar seu perfil e o ranking</td>
              </tr>
              <tr>
                <td>Respostas aos exercícios</td>
                <td>Gerado pelo uso</td>
                <td>Corrigir, gerar feedback e medir sua evolução</td>
              </tr>
              <tr>
                <td>Progresso, XP e nível por idioma</td>
                <td>Gerado pelo uso</td>
                <td>Liberar fases, montar o roadmap e o ranking</td>
              </tr>
              <tr>
                <td>Datas de criação e alteração dos registros</td>
                <td>Gerado pelo sistema</td>
                <td>Auditoria, segurança e suporte</td>
              </tr>
              <tr>
                <td>Dados enviados pelo formulário de contato</td>
                <td>Você, ao nos escrever</td>
                <td>
                  Responder seu chamado. Inclui o endereço de página, o
                  navegador/dispositivo e o IP de origem, usados para reproduzir
                  bugs e conter abuso do formulário
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          <strong>Não coletamos</strong> dados sensíveis (origem racial, opinião
          política, saúde, biometria, entre outros), não pedimos documentos, não
          pedimos dados de pagamento e não rastreamos sua navegação em outros
          sites.
        </p>
      </>
    ),
  },
  {
    id: "menores",
    titulo: "Crianças e adolescentes",
    conteudo: (
      <>
        <p>
          A plataforma é destinada a maiores de 13 anos. Adolescentes entre 13 e
          17 anos devem usá-la com ciência e consentimento de pelo menos um dos
          pais ou do responsável legal.
        </p>
        <p>
          Se identificarmos uma conta de criança menor de 13 anos criada sem o
          consentimento devido, ela será excluída. Responsáveis podem solicitar
          a exclusão a qualquer momento pela{" "}
          <a href="/contato?tipo=conta">página de contato</a>.
        </p>
      </>
    ),
  },
  {
    id: "base-legal",
    titulo: "Com que base legal tratamos seus dados",
    conteudo: (
      <>
        <ul>
          <li>
            <strong>Execução de contrato (art. 7º, V)</strong> — cadastro, login,
            correção de exercícios e registro de progresso. Sem esses dados a
            plataforma simplesmente não funciona.
          </li>
          <li>
            <strong>Legítimo interesse (art. 7º, IX)</strong> — segurança da
            conta, prevenção a fraude e abuso, e resposta aos chamados de
            suporte.
          </li>
          <li>
            <strong>Cumprimento de obrigação legal (art. 7º, II)</strong> —
            guarda de registros quando exigida por lei.
          </li>
          <li>
            <strong>Consentimento (art. 7º, I)</strong> — envio da foto de
            perfil, que é opcional e pode ser removida quando você quiser.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "inteligencia-artificial",
    titulo: "Uso de inteligência artificial",
    conteudo: (
      <>
        <p>
          Esta é a parte mais importante para você entender, então vamos ser
          diretos:
        </p>
        <p>
          Nas questões dissertativas, o texto que você escreve é enviado ao{" "}
          <strong>Google Gemini</strong> para ser avaliado. O envio contém
          apenas <strong>o enunciado da pergunta, a resposta esperada e a sua
          resposta</strong>. Seu nome, seu email e o identificador da sua conta{" "}
          <strong>não</strong> são enviados.
        </p>
        <p>
          A mesma tecnologia é usada para gerar os exercícios de cada fase — e
          nesse caso nenhum dado seu é enviado, apenas o idioma e o nível.
        </p>
        <div className="doc-nota doc-nota--alerta">
          <strong>Recomendação:</strong> não escreva informações pessoais ou
          confidenciais dentro das respostas dos exercícios. Uma vez enviado a um
          serviço externo, o conteúdo passa a ser regido também pelas políticas
          desse serviço.
        </div>
        <p>
          Questões de múltipla escolha são corrigidas internamente, sem qualquer
          envio externo.
        </p>
        <p>
          A correção automática não produz efeitos jurídicos nem restringe
          direitos — ela apenas pontua um exercício. Ainda assim, se você
          discordar de uma correção, pode nos pedir revisão humana pela{" "}
          <a href="/contato?tipo=bug">página de contato</a>.
        </p>
      </>
    ),
  },
  {
    id: "compartilhamento",
    titulo: "Com quem compartilhamos",
    conteudo: (
      <>
        <p>
          Não vendemos, alugamos nem cedemos seus dados pessoais. O
          compartilhamento se limita aos operadores necessários para a
          plataforma funcionar:
        </p>
        <div className="doc-tabela-wrapper">
          <table className="doc-tabela">
            <thead>
              <tr>
                <th>Quem</th>
                <th>O que recebe</th>
                <th>Por quê</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Google (Gemini)</td>
                <td>Texto das suas respostas dissertativas, sem identificação</td>
                <td>Correção automática e geração de exercícios</td>
              </tr>
              <tr>
                <td>Provedor de email</td>
                <td>Seu email, nome e o conteúdo da mensagem</td>
                <td>
                  Enviar código de redefinição de senha e responder chamados de
                  suporte
                </td>
              </tr>
              <tr>
                <td>Provedor de hospedagem</td>
                <td>Dados armazenados no banco e logs de acesso</td>
                <td>Manter a aplicação e o banco de dados no ar</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Também podemos divulgar dados mediante ordem judicial ou requisição de
          autoridade competente, nos limites da lei.
        </p>
        <p>
          Parte desses serviços processa dados fora do Brasil. Nessas
          transferências internacionais buscamos fornecedores que ofereçam grau
          de proteção compatível com o exigido pela LGPD.
        </p>
      </>
    ),
  },
  {
    id: "retencao",
    titulo: "Por quanto tempo guardamos",
    conteudo: (
      <>
        <ul>
          <li>
            <strong>Dados da conta e progresso</strong> — enquanto sua conta
            existir.
          </li>
          <li>
            <strong>Códigos de redefinição de senha</strong> — 15 minutos. Depois
            disso expiram, e pedir um novo código invalida o anterior.
          </li>
          <li>
            <strong>Registros de tentativas de redefinição</strong> — usados para
            limitar abuso, mantidos por período curto.
          </li>
          <li>
            <strong>Mensagens de suporte</strong> — mantidas enquanto necessárias
            para o atendimento e para o histórico do chamado.
          </li>
          <li>
            <strong>Após a exclusão da conta</strong> — os dados são removidos ou
            anonimizados, ressalvado o que a lei obrigue a manter.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "seguranca",
    titulo: "Como protegemos seus dados",
    conteudo: (
      <>
        <ul>
          <li>
            Senhas armazenadas exclusivamente como <em>hash</em> BCrypt — nem
            nós conseguimos ler sua senha.
          </li>
          <li>
            Autenticação por token JWT com expiração, e revogação do token no
            logout.
          </li>
          <li>Tráfego entre o app e o servidor protegido por HTTPS.</li>
          <li>
            Limites de tentativas na redefinição de senha e no formulário de
            contato, para conter ataques automatizados.
          </li>
          <li>
            Respostas genéricas na recuperação de senha, para não revelar quais
            emails estão cadastrados.
          </li>
        </ul>
        <p>
          Nenhum sistema é totalmente imune. Se ocorrer um incidente de segurança
          com risco relevante aos seus direitos, comunicaremos você e a{" "}
          <strong>ANPD</strong> conforme o art. 48 da LGPD.
        </p>
      </>
    ),
  },
  {
    id: "direitos",
    titulo: "Seus direitos",
    conteudo: (
      <>
        <p>
          A LGPD garante a você, a qualquer momento e sem custo, o direito de:
        </p>
        <ul>
          <li>confirmar se tratamos dados seus e acessá-los;</li>
          <li>corrigir dados incompletos, inexatos ou desatualizados;</li>
          <li>
            solicitar anonimização, bloqueio ou eliminação de dados
            desnecessários ou tratados em desconformidade com a lei;
          </li>
          <li>solicitar a portabilidade dos seus dados;</li>
          <li>revogar consentimento e pedir a exclusão da conta;</li>
          <li>
            saber com quais entidades compartilhamos seus dados — a lista está na
            seção 6;
          </li>
          <li>opor-se a um tratamento e pedir revisão de decisão automatizada.</li>
        </ul>
        <p>
          Nome, email e foto você mesmo altera direto no perfil, dentro do app.
          Para os demais pedidos, escreva pela{" "}
          <a href="/contato?tipo=conta">página de contato</a> usando o mesmo
          email do cadastro. Confirmamos o recebimento e respondemos em até{" "}
          <strong>15 dias</strong>.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    titulo: "Cookies e armazenamento local",
    conteudo: (
      <>
        <p>
          Não usamos cookies de publicidade nem de rastreamento de terceiros. O
          que guardamos no seu dispositivo é o mínimo para a sessão funcionar:
        </p>
        <ul>
          <li>
            <strong>Token de autenticação</strong> — mantém você logado entre
            sessões. Removido no logout.
          </li>
          <li>
            <strong>Idioma selecionado</strong> — lembra sua última escolha.
          </li>
          <li>
            <strong>Controle de tentativas de redefinição</strong> — impede novas
            tentativas durante o bloqueio temporário.
          </li>
        </ul>
        <p>
          Limpar os dados do navegador ou desinstalar o app remove todos esses
          registros locais.
        </p>
      </>
    ),
  },
  {
    id: "alteracoes",
    titulo: "Alterações nesta política",
    conteudo: (
      <>
        <p>
          Podemos atualizar este documento para refletir mudanças na plataforma
          ou na legislação. A data de última atualização no topo da página sempre
          indica a versão vigente.
        </p>
        <p>
          Quando a mudança for significativa — por exemplo, uma nova finalidade
          de uso dos dados — avisaremos você por email ou por um aviso dentro do
          app antes que ela passe a valer.
        </p>
      </>
    ),
  },
];

const Privacidade = () => (
  <DocPage
    badge="LGPD"
    titulo="Política de Privacidade"
    subtitulo="Como o Siedro coleta, usa, compartilha e protege os seus dados pessoais — em português claro."
    atualizadoEm="3 de agosto de 2026"
    secoes={SECOES}
  />
);

export default Privacidade;
