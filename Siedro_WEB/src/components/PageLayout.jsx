import { useEffect, useState } from "react";
import logo from "../assets/logo.png";

const APP_URL = "https://app.siedro.site";

const PageLayout = ({ children }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="page-shell">
      <nav className={`navbar ${scrolled ? "scrolled" : ""}`}>
        <div className="navbar-content">
          <a href="/" className="navbar-brand">
            <img src={logo} alt="Siedro" className="w-12 h-12" />
            <span className="navbar-title">SIEDRO</span>
          </a>

          <ul className="navbar-links">
            <li>
              <a href="/ajuda">Central de Ajuda</a>
            </li>
            <li>
              <a href="/contato">Contato</a>
            </li>
          </ul>

          <div className="navbar-cta">
            <a
              className="btn btn-primary"
              href={APP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Abrir o app
            </a>
          </div>
        </div>
      </nav>

      <main className="page-main">{children}</main>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="footer-brand-name flex flex-row items-center gap-2">
              <img src={logo} alt="Siedro" className="w-12 h-12" />
              SIEDRO
            </span>
            <p>
              Plataforma de aprendizado de idiomas com inteligência artificial.
              Aprenda de forma divertida, personalizada e gamificada.
            </p>
          </div>

          <div className="footer-column">
            <h4>PRODUTO</h4>
            <ul>
              <li>
                <a href="/#idiomas">Idiomas</a>
              </li>
              <li>
                <a href="/#how-it-works">Como Funciona</a>
              </li>
              <li>
                <a href="/#cta">Comece já</a>
              </li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>SUPORTE</h4>
            <ul>
              <li>
                <a href="/ajuda">Central de Ajuda</a>
              </li>
              <li>
                <a href="/contato">Contato</a>
              </li>
              <li>
                <a href="/privacidade">Privacidade</a>
              </li>
              <li>
                <a href="/termos">Termos de Uso</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Siedro - Todos os direitos reservados.</span>
        </div>
      </footer>
    </div>
  );
};

export default PageLayout;
