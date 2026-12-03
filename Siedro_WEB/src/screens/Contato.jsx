import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import logo from "../assets/logo.png";
import { enviarContato } from "../services/api";

const MIN_MENSAGEM = 20;
const MAX_MENSAGEM = 4000;
const MAX_ASSUNTO = 150;

const TIPOS = [
  {
    valor: "bug",
    icone: "🐞",
    titulo: "Reportar um bug",
    descricao: "Algo quebrou ou não funciona como deveria",
  },
  {
    valor: "duvida",
    icone: "❓",
    titulo: "Dúvida",
    descricao: "Preciso de ajuda para usar a plataforma",
  },
  {
    valor: "sugestao",
    icone: "💡",
    titulo: "Sugestão",
    descricao: "Tenho uma ideia para melhorar o Siedro",
  },
  {
    valor: "conta",
    icone: "🔐",
    titulo: "Minha conta",
    descricao: "Acesso, senha, dados ou exclusão de conta",
  },
  {
    valor: "outro",
    icone: "✉️",
    titulo: "Outro assunto",
    descricao: "Qualquer outra coisa que quiser falar",
  },
];

const PLACEHOLDERS = {
  bug: "O que você estava fazendo?\nO que aconteceu?\nO que você esperava que acontecesse?",
  duvida: "Conte com detalhes o que você está tentando fazer.",
  sugestao: "Descreva sua ideia e o problema que ela resolveria.",
  conta: "Descreva o que está acontecendo com a sua conta.",
  outro: "Escreva sua mensagem.",
};

const emailValido = (valor) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor);

const Contato = () => {
  const [searchParams] = useSearchParams();
  const tipoInicial = TIPOS.some((t) => t.valor === searchParams.get("tipo"))
    ? searchParams.get("tipo")
    : "bug";

  const [tipo, setTipo] = useState(tipoInicial);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [assunto, setAssunto] = useState("");
  const [mensagem, setMensagem] = useState("");

  const [tocado, setTocado] = useState({});
  const [status, setStatus] = useState(null);
  const [erroEnvio, setErroEnvio] = useState("");
  const [protocolo, setProtocolo] = useState("");

  const erros = useMemo(() => {
    const lista = {};
    if (nome.trim().length < 2) lista.nome = "Informe seu nome.";
    if (!emailValido(email.trim())) lista.email = "Informe um email válido.";
    if (assunto.trim().length < 3) lista.assunto = "Informe um assunto.";
    if (mensagem.trim().length < MIN_MENSAGEM)
      lista.mensagem = `Faltam ${MIN_MENSAGEM - mensagem.trim().length} caracteres.`;
    return lista;
  }, [nome, email, assunto, mensagem]);

  const formValido = Object.keys(erros).length === 0;

  const marcarTocado = (campo) => setTocado((atual) => ({ ...atual, [campo]: true }));

  const mostrarErro = (campo) => tocado[campo] && erros[campo];

  const handleSubmit = async (event) => {
    event.preventDefault();

    setTocado({ nome: true, email: true, assunto: true, mensagem: true });
    if (!formValido || status === "loading") return;

    setStatus("loading");
    setErroEnvio("");

    try {
      const response = await enviarContato({
        nome: nome.trim(),
        email: email.trim(),
        tipo,
        assunto: assunto.trim(),
        mensagem: mensagem.trim(),
        pagina: window.location.href,
        dispositivo: navigator.userAgent,
      });

      setProtocolo(response?.protocolo || "");
      setStatus("success");
    } catch (error) {
      const mensagemApi = error?.response?.data?.message;
      setErroEnvio(
        mensagemApi ||
          "Não foi possível enviar sua mensagem agora. Tente novamente em instantes.",
      );
      setStatus("error");
    }
  };

  const enviarOutra = () => {
    setStatus(null);
    setProtocolo("");
    setAssunto("");
    setMensagem("");
    setTocado({});
  };

  return (
    <div className="contato-page">
      <div className="contato-bg-orb contato-bg-orb--1"></div>
      <div className="contato-bg-orb contato-bg-orb--2"></div>

      <div className="contato-container animate-fade-up">
        <a href="/" className="contato-back">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Voltar para o site
        </a>

        <div className="contato-card">
          <div className="contato-header">
            <img src={logo} alt="Siedro" className="contato-logo" />
            <h1 className="contato-title">Fale com a gente</h1>
            <p className="contato-subtitle">
              Encontrou um bug, tem uma dúvida ou uma sugestão? Preencha o
              formulário abaixo — respondemos por email em até 2 dias úteis.
            </p>
          </div>

          {status === "success" ? (
            <div className="contato-success animate-fade-up">
              <div className="contato-success-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <h2 className="contato-success-title">Mensagem enviada!</h2>
              <p className="contato-success-message">
                Enviamos uma confirmação para <strong>{email.trim()}</strong>.
                Nossa equipe já recebeu seu chamado e responde em até 2 dias
                úteis.
              </p>

              {protocolo && (
                <div className="contato-protocolo">
                  <span className="contato-protocolo-label">PROTOCOLO</span>
                  <span className="contato-protocolo-valor">{protocolo}</span>
                </div>
              )}

              <div className="contato-success-actions">
                <a href="/" className="btn btn-primary btn-lg">
                  Voltar para o início
                </a>
                <button
                  type="button"
                  className="btn btn-outline btn-lg"
                  onClick={enviarOutra}
                >
                  Enviar outra mensagem
                </button>
              </div>
            </div>
          ) : (
            <form className="contato-form" onSubmit={handleSubmit} noValidate>
              <div className="contato-field">
                <span className="contato-label">Sobre o que você quer falar?</span>
                <div className="contato-tipos" role="radiogroup">
                  {TIPOS.map((item) => (
                    <button
                      type="button"
                      key={item.valor}
                      role="radio"
                      aria-checked={tipo === item.valor}
                      className={`contato-tipo ${tipo === item.valor ? "ativo" : ""}`}
                      onClick={() => setTipo(item.valor)}
                    >
                      <span className="contato-tipo-icone">{item.icone}</span>
                      <span className="contato-tipo-texto">
                        <strong>{item.titulo}</strong>
                        <span>{item.descricao}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="contato-row">
                <div className="contato-field">
                  <label className="contato-label" htmlFor="contato-nome">
                    Seu nome
                  </label>
                  <input
                    id="contato-nome"
                    type="text"
                    autoComplete="name"
                    className={`contato-input ${mostrarErro("nome") ? "invalid" : ""}`}
                    placeholder="Como podemos te chamar?"
                    value={nome}
                    maxLength={120}
                    onChange={(e) => setNome(e.target.value)}
                    onBlur={() => marcarTocado("nome")}
                  />
                  {mostrarErro("nome") && (
                    <span className="contato-field-error">{erros.nome}</span>
                  )}
                </div>

                <div className="contato-field">
                  <label className="contato-label" htmlFor="contato-email">
                    Seu email
                  </label>
                  <input
                    id="contato-email"
                    type="email"
                    autoComplete="email"
                    className={`contato-input ${mostrarErro("email") ? "invalid" : ""}`}
                    placeholder="voce@email.com"
                    value={email}
                    maxLength={254}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => marcarTocado("email")}
                  />
                  {mostrarErro("email") && (
                    <span className="contato-field-error">{erros.email}</span>
                  )}
                </div>
              </div>

              <div className="contato-field">
                <label className="contato-label" htmlFor="contato-assunto">
                  Assunto
                </label>
                <input
                  id="contato-assunto"
                  type="text"
                  className={`contato-input ${mostrarErro("assunto") ? "invalid" : ""}`}
                  placeholder="Resuma em uma frase"
                  value={assunto}
                  maxLength={MAX_ASSUNTO}
                  onChange={(e) => setAssunto(e.target.value)}
                  onBlur={() => marcarTocado("assunto")}
                />
                {mostrarErro("assunto") && (
                  <span className="contato-field-error">{erros.assunto}</span>
                )}
              </div>

              <div className="contato-field">
                <label className="contato-label" htmlFor="contato-mensagem">
                  Mensagem
                </label>
                <textarea
                  id="contato-mensagem"
                  rows={6}
                  className={`contato-input contato-textarea ${mostrarErro("mensagem") ? "invalid" : ""}`}
                  placeholder={PLACEHOLDERS[tipo]}
                  value={mensagem}
                  maxLength={MAX_MENSAGEM}
                  onChange={(e) => setMensagem(e.target.value)}
                  onBlur={() => marcarTocado("mensagem")}
                />
                <div className="contato-textarea-footer">
                  {mostrarErro("mensagem") ? (
                    <span className="contato-field-error">{erros.mensagem}</span>
                  ) : (
                    <span className="contato-hint">
                      {tipo === "bug"
                        ? "Quanto mais detalhes, mais rápido conseguimos corrigir."
                        : "Mínimo de 20 caracteres."}
                    </span>
                  )}
                  <span className="contato-contador">
                    {mensagem.length}/{MAX_MENSAGEM}
                  </span>
                </div>
              </div>

              {status === "error" && (
                <div className="contato-error-banner">
                  <div className="contato-error-icon">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                  </div>
                  <p>{erroEnvio}</p>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-lg contato-submit"
                disabled={status === "loading"}
              >
                {status === "loading" ? (
                  <>
                    <span className="contato-spinner"></span>
                    Enviando...
                  </>
                ) : (
                  <>
                    Enviar mensagem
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
                  </>
                )}
              </button>

              <p className="contato-privacidade">
                Ao enviar, você concorda que usemos seu email apenas para
                responder este chamado.
              </p>
            </form>
          )}
        </div>

        <p className="contato-footer-text">
          © 2026 Siedro. Todos os direitos reservados.
        </p>
      </div>
    </div>
  );
};

export default Contato;
