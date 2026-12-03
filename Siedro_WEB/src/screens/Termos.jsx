import DocPage from "../components/DocPage";

const SECOES = [
  {
    id: "aceitacao",
    titulo: "Aceitação dos termos",
    conteudo: (
      <>
        <p>
          Estes Termos de Uso regem o acesso e a utilização do{" "}
          <strong>Siedro</strong>, plataforma de aprendizado de idiomas apoiada
          por inteligência artificial, disponível em{" "}
          <strong>siedro.site</strong> e <strong>app.siedro.site</strong>.
        </p>
        <p>
          Ao criar uma conta ou utilizar a plataforma, você concorda com estes
          termos e com a{" "}
          <a href="/privacidade">Política de Privacidade</a>. Se não concordar
          com algum ponto, não utilize o serviço.
        </p>
      </>
    ),
  },
  {
    id: "servico",
    titulo: "O que o Siedro oferece",
    conteudo: (
      <>
        <p>
          O Siedro oferece exercícios de idiomas gerados por inteligência
          artificial, organizados em um roadmap de fases e níveis, com correção
          automática, feedback, sistema de XP e ranking entre estudantes.
        </p>
        <p>
          Os idiomas atualmente disponíveis são inglês, espanhol, francês,
          italiano, alemão e português.
        </p>
        <div className="doc-nota">
          <strong>O Siedro é gratuito.</strong> Não cobramos assinatura, não
          pedimos dados de pagamento e não há funcionalidades pagas. Podemos
          introduzir recursos pagos no futuro, mas nunca de forma retroativa
          sobre o que hoje é gratuito, e sempre com aviso prévio.
        </div>
      </>
    ),
  },
  {
    id: "conta",
    titulo: "Sua conta",
    conteudo: (
      <>
        <p>Para usar a plataforma você precisa criar uma conta. Ao fazê-lo:</p>
        <ul>
          <li>
            você declara que as informações fornecidas são verdadeiras e que o
            email informado é seu;
          </li>
          <li>
            você é responsável por manter sua senha em sigilo e por toda
            atividade realizada na sua conta;
          </li>
          <li>
            você deve ter no mínimo <strong>13 anos</strong>; entre 13 e 17 anos,
            é necessária a ciência e o consentimento de um responsável legal;
          </li>
          <li>
            você não deve criar múltiplas contas para manipular o ranking nem
            transferir sua conta a terceiros.
          </li>
        </ul>
        <p>
          Se suspeitar de acesso não autorizado, troque sua senha imediatamente e
          nos avise pela <a href="/contato?tipo=conta">página de contato</a>.
        </p>
      </>
    ),
  },
  {
    id: "uso-aceitavel",
    titulo: "Uso aceitável",
    conteudo: (
      <>
        <p>Ao usar o Siedro, você concorda em não:</p>
        <ul>
          <li>
            tentar burlar limites técnicos, autenticação ou os limites diários de
            geração por IA;
          </li>
          <li>
            usar robôs, scripts ou automações para acessar a plataforma, gerar
            exercícios em massa ou inflar pontuação;
          </li>
          <li>
            fazer engenharia reversa, copiar, revender ou redistribuir o serviço
            ou seu conteúdo;
          </li>
          <li>
            sobrecarregar deliberadamente a infraestrutura, incluindo abuso do
            formulário de contato e do envio de emails;
          </li>
          <li>
            inserir nas respostas, no nome de perfil ou na foto qualquer conteúdo
            ilegal, ofensivo, discriminatório ou que viole direitos de terceiros;
          </li>
          <li>
            utilizar a plataforma para qualquer finalidade contrária à
            legislação brasileira.
          </li>
        </ul>
        <p>
          O descumprimento pode levar à suspensão ou ao encerramento da conta,
          conforme a seção 8.
        </p>
      </>
    ),
  },
  {
    id: "conteudo-ia",
    titulo: "Conteúdo gerado por inteligência artificial",
    conteudo: (
      <>
        <p>
          Os exercícios, as correções e os feedbacks são produzidos
          automaticamente por modelos de inteligência artificial. Isso traz uma
          consequência que você precisa conhecer:
        </p>
        <div className="doc-nota doc-nota--alerta">
          <strong>O conteúdo pode conter erros.</strong> Uma resposta correta
          pode ser marcada como incorreta, e explicações gramaticais podem estar
          imprecisas. O Siedro é uma ferramenta de apoio ao estudo e{" "}
          <strong>não substitui</strong> ensino formal, professor, certificação
          ou avaliação oficial de proficiência.
        </div>
        <p>
          Encontrou um erro de correção ou de conteúdo? Reporte pela{" "}
          <a href="/contato?tipo=bug">página de contato</a> — é assim que a
          plataforma melhora.
        </p>
        <p>
          O texto que você escreve nas questões dissertativas é enviado a um
          serviço externo de IA para avaliação. Os detalhes desse envio estão na{" "}
          <a href="/privacidade#inteligencia-artificial">
            Política de Privacidade
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: "propriedade",
    titulo: "Propriedade intelectual",
    conteudo: (
      <>
        <p>
          A marca Siedro, o logotipo, a interface, o código-fonte e a
          organização didática do conteúdo pertencem ao Siedro e são protegidos
          pela legislação de propriedade intelectual. O uso da plataforma não
          transfere nenhum desses direitos a você.
        </p>
        <p>
          Você recebe uma licença pessoal, limitada, revogável e não exclusiva
          para usar o Siedro com finalidade de estudo próprio.
        </p>
        <p>
          O conteúdo que você produz — as respostas que escreve — continua sendo
          seu. Você nos concede apenas a autorização necessária para armazenar,
          processar e submeter esse conteúdo à correção automática, como descrito
          na Política de Privacidade.
        </p>
      </>
    ),
  },
  {
    id: "disponibilidade",
    titulo: "Disponibilidade e limitação de responsabilidade",
    conteudo: (
      <>
        <p>
          O serviço é fornecido <strong>"no estado em que se encontra"</strong>.
          Não garantimos disponibilidade ininterrupta: pode haver manutenção,
          instabilidade, indisponibilidade de serviços de terceiros dos quais
          dependemos ou interrupção por motivos técnicos.
        </p>
        <p>Nos limites permitidos pela lei, o Siedro não se responsabiliza por:</p>
        <ul>
          <li>
            resultados de aprendizado, aprovação em provas ou obtenção de
            certificações;
          </li>
          <li>
            erros no conteúdo gerado por IA ou decisões tomadas com base nele;
          </li>
          <li>perda de progresso decorrente de falha técnica ou de terceiros;</li>
          <li>
            uso indevido da sua conta por descuido com suas credenciais.
          </li>
        </ul>
        <p>
          Nada nesta seção afasta os direitos que o{" "}
          <strong>Código de Defesa do Consumidor</strong> garante a você.
        </p>
      </>
    ),
  },
  {
    id: "encerramento",
    titulo: "Suspensão e encerramento",
    conteudo: (
      <>
        <p>
          <strong>Por você:</strong> a exclusão da conta pode ser solicitada a
          qualquer momento pela{" "}
          <a href="/contato?tipo=conta">página de contato</a>, com o assunto
          "Minha conta". O procedimento e os prazos estão descritos na Política
          de Privacidade.
        </p>
        <p>
          <strong>Por nós:</strong> podemos suspender ou encerrar contas que
          violem estes termos, especialmente em casos de fraude no ranking, abuso
          da infraestrutura ou conteúdo ilegal. Sempre que possível avisaremos
          antes, com a oportunidade de correção — salvo quando a gravidade ou uma
          obrigação legal exigir ação imediata.
        </p>
        <p>
          Podemos ainda descontinuar a plataforma. Nesse caso, avisaremos com
          antecedência razoável para que você possa solicitar seus dados.
        </p>
      </>
    ),
  },
  {
    id: "alteracoes",
    titulo: "Alterações destes termos",
    conteudo: (
      <p>
        Podemos alterar estes Termos de Uso a qualquer momento. A data de última
        atualização no topo indica a versão vigente, e mudanças relevantes serão
        comunicadas por email ou por aviso dentro do app. Continuar usando a
        plataforma após a vigência de uma nova versão significa concordar com
        ela.
      </p>
    ),
  },
  {
    id: "foro",
    titulo: "Lei aplicável e foro",
    conteudo: (
      <p>
        Estes termos são regidos pelas leis da República Federativa do Brasil.
        Eventuais controvérsias serão resolvidas no foro do domicílio do usuário,
        conforme assegurado pelo Código de Defesa do Consumidor.
      </p>
    ),
  },
];

const Termos = () => (
  <DocPage
    badge="TERMOS DE USO"
    titulo="Termos de Uso"
    subtitulo="As regras do jogo: o que você pode esperar do Siedro e o que esperamos de você."
    atualizadoEm="3 de agosto de 2026"
    secoes={SECOES}
  />
);

export default Termos;
