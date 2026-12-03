import logo from "../assets/logo.png";

const NotFound = () => {
  return (
    <div className="notfound-page">
      <div className="notfound-bg-orb notfound-bg-orb--1"></div>
      <div className="notfound-bg-orb notfound-bg-orb--2"></div>

      <div className="notfound-container animate-fade-up">
        <div className="notfound-card">
          <div className="notfound-header">
            <img src={logo} alt="Siedro" className="notfound-logo" />
            <span className="notfound-brand">SIEDRO</span>
          </div>

          <div className="notfound-code-wrapper">
            <span className="notfound-code">404</span>
            <div className="notfound-code-badge">
              <svg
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
              Página não encontrada
            </div>
          </div>

          <h1 className="notfound-title">Não achamos essa página</h1>
          <p className="notfound-subtitle">
            O endereço que você acessou pode ter sido movido, removido ou nunca
            existiu. Verifique o link ou volte para a página inicial.
          </p>

          <div className="notfound-actions">
            <a href="/" className="btn btn-primary btn-lg">
              Voltar para o início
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
          </div>

          <div className="notfound-links">
            <h3>Talvez você procure por</h3>
            <ul>
              <li>
                <a href="/#idiomas">
                  <span className="notfound-link-icon">🌎</span>
                  <span className="notfound-link-text">
                    <strong>Idiomas disponíveis</strong>
                    <span>Veja todos os idiomas do Siedro</span>
                  </span>
                  <svg
                    className="notfound-link-arrow"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </a>
              </li>
              <li>
                <a href="/#how-it-works">
                  <span className="notfound-link-icon">🧭</span>
                  <span className="notfound-link-text">
                    <strong>Como funciona</strong>
                    <span>Entenda a plataforma em 4 passos</span>
                  </span>
                  <svg
                    className="notfound-link-arrow"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </a>
              </li>
              <li>
                <a href="/#cta">
                  <span className="notfound-link-icon">🚀</span>
                  <span className="notfound-link-text">
                    <strong>Comece a aprender</strong>
                    <span>Crie sua conta gratuitamente</span>
                  </span>
                  <svg
                    className="notfound-link-arrow"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <p className="notfound-footer-text">
          © 2026 Siedro. Todos os direitos reservados.
        </p>
      </div>
    </div>
  );
};

export default NotFound;
