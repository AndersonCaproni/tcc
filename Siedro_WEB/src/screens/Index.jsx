import { useEffect, useRef, useState } from "react";
import us from "../assets/us.svg";
import es from "../assets/es.svg";
import fr from "../assets/fr.svg";
import it from "../assets/it.svg";
import de from "../assets/de.svg";
import pt from "../assets/br.svg";
import logo from "../assets/logo.png";

const INSTALL_URL = "https://app.siedro.site/instalar/";
const APP_URL = "https://app.siedro.site";

const Index = () => {
  const [navScrolled, setNavScrolled] = useState(false);
  const [menuLinks, setMenuLinks] = useState(false);
  const observerRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setNavScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-visible");
            observerRef.current.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    );

    document.querySelectorAll(".scroll-animate").forEach((el) => {
      observerRef.current.observe(el);
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observerRef.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      document.querySelectorAll(".scroll-animate").forEach((el) => {
        if (!el.classList.contains("animate-visible")) {
          observerRef.current?.observe(el);
        }
      });
    }, 100);
    return () => clearTimeout(timer);
  });

  return (
    <>
      <nav className={`navbar ${navScrolled ? "scrolled" : ""}`} id="navbar">
        <div className="navbar-content">
          <a href="#" className="navbar-brand">
            <img src={logo} alt="logo" className="w-12 h-12" />
            <span className="navbar-title">SIEDRO</span>
          </a>

          <ul className="navbar-links">
            <li>
              <a href="#idiomas">Idiomas</a>
            </li>
            <li>
              <a href="#how-it-works">Como Funciona</a>
            </li>
            <li>
              <a href="#cta">Comece já</a>
            </li>
          </ul>

          <div className="navbar-cta">
            <a
              className="btn btn-ghost"
              href={APP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Entrar
            </a>
          </div>

          <button
            className="mobile-menu-toggle"
            onClick={() => setMenuLinks(!menuLinks)}
            aria-label="Menu"
          >
            <span className={`hamburger ${menuLinks ? "open" : ""}`}></span>
          </button>
        </div>

        <ul className={`menu-links ${menuLinks ? "open" : "closed"}`}>
          <li>
            <a href="#idiomas">Idiomas</a>
          </li>
          <li>
            <a href="#how-it-works">Como Funciona</a>
          </li>
          <li>
            <a href="#cta">Comece já</a>
          </li>
          <a href={INSTALL_URL} className="btn btn-primary btn-sm w-full">
            Baixar o App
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
        </ul>
      </nav>

      <section className="hero" id="hero">
        <div className="hero-bg-orb hero-bg-orb--1"></div>
        <div className="hero-bg-orb hero-bg-orb--2"></div>
        <div className="hero-bg-orb hero-bg-orb--3"></div>

        <div className="hero-content">
          <div className="hero-text">
            <div className="hero-badge animate-fade-up">
              <span className="hero-badge-dot"></span>
              INTELIGÊNCIA ARTIFICIAL
            </div>

            <h1 className="hero-title animate-fade-up-delay-1">
              Aprenda idiomas com o poder da{" "}
              <span className="hero-title-accent">Inteligência Artificial</span>
            </h1>

            <p className="hero-subtitle animate-fade-up-delay-2">
              O Siedro utiliza IA avançada para criar exercícios personalizados,
              fornecer feedback inteligente e adaptar seu aprendizado ao seu
              ritmo. Aprenda de forma divertida, eficiente e gamificada.
            </p>

            <div className="hero-actions animate-fade-up-delay-3">
              <a href={INSTALL_URL} className="btn btn-primary btn-lg">
                Baixar o App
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

            <div className="hero-stats animate-fade-up-delay-3">
              <div className="hero-stat">
                <span className="hero-stat-value">6+</span>
                <span className="hero-stat-label">IDIOMAS</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat-value">IA</span>
                <span className="hero-stat-label">FEEDBACK</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat-value">100%</span>
                <span className="hero-stat-label">GRATUITO</span>
              </div>
            </div>
          </div>

          <div className="hero-visual animate-slide-right">
            <div className="hero-image-container">
              <img
                src="/hero.png"
                alt="Siedro - Plataforma de aprendizado de idiomas com IA"
                className="hero-image"
              />
              <div className="hero-floating-card hero-floating-card--1">
                <div
                  className="hero-floating-icon"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(40,167,69,0.15), rgba(40,167,69,0.25))",
                  }}
                >
                  ✨
                </div>
                <div className="hero-floating-text">
                  <strong>+50 XP</strong>
                  <span>Fase concluída!</span>
                </div>
              </div>
              <div className="hero-floating-card hero-floating-card--2">
                <div
                  className="hero-floating-icon"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(0,102,255,0.15), rgba(0,102,255,0.25))",
                  }}
                >
                  🧠
                </div>
                <div className="hero-floating-text">
                  <strong>Feedback IA</strong>
                  <span>Analise personalizada</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="languages-bar" id="idiomas">
        <p className="languages-bar-label">IDIOMAS DISPONÍVEIS</p>
        <div style={{ display: "flex", overflow: "hidden" }}>
          <div className="languages-ticker">
            {[
              { img: pt, name: "Português" },
              { img: us, name: "Inglês" },
              { img: es, name: "Espanhol" },
              { img: fr, name: "Francês" },
              { img: it, name: "Italiano" },
              { img: de, name: "Alemão" },
              { img: pt, name: "Português" },
              { img: us, name: "Inglês" },
              { img: es, name: "Espanhol" },
              { img: fr, name: "Francês" },
              { img: it, name: "Italiano" },
              { img: de, name: "Alemão" },
            ].map((lang, i) => (
              <div className="language-chip" key={i}>
                <img className="language-chip-flag" src={lang.img} />
                <span className="language-chip-name">{lang.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="how-it-works" id="how-it-works">
        <div className="section-header scroll-animate animate-fade-up">
          <h2 className="section-title">Comece a aprender em minutos</h2>
          <p className="section-subtitle">
            Uma experiência simples, intuitiva e recompensadora do início ao
            fim.
          </p>
        </div>

        <div className="steps-container">
          <div className="step scroll-animate animate-fade-up">
            <div className="step-number">1</div>
            <div className="step-content">
              <h3>Crie sua conta</h3>
              <p>
                Cadastro rápido e gratuito. Escolha o idioma que deseja aprender
                e personalize seu perfil.
              </p>
            </div>
          </div>

          <div className="step scroll-animate animate-fade-up">
            <div className="step-number step-number--alt">2</div>
            <div className="step-content">
              <h3>Explore o mapa de aprendizado</h3>
              <p>
                Navegue por um roadmap visual com fases progressivas. Cada fase
                contém exercícios gerados por IA adaptados ao seu nível atual.
              </p>
            </div>
          </div>

          <div className="step scroll-animate animate-fade-up">
            <div className="step-number">3</div>
            <div className="step-content">
              <h3>Complete exercícios interativos</h3>
              <p>
                Responda perguntas de múltipla escolha e questões abertas. A IA
                avalia suas respostas em tempo real e gera feedback
                personalizado.
              </p>
            </div>
          </div>

          <div className="step scroll-animate animate-fade-up">
            <div className="step-number step-number--alt">4</div>
            <div className="step-content">
              <h3>Evolua e compita</h3>
              <p>
                Ganhe XP, suba de nível, desbloqueie novas fases e dispute o
                ranking com outros estudantes. Aprender nunca foi tão divertido!
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta" id="cta">
        <div className="cta-bg-pattern"></div>
        <div className="cta-content scroll-animate animate-fade-up">
          <h2 className="cta-title">Pronto para dominar um novo idioma?</h2>
          <p className="cta-subtitle">
            Junte-se a milhares de estudantes que já estão aprendendo com a IA
            do Siedro. Comece grátis agora.
          </p>
          <a href="#hero" className="btn btn-primary btn-lg">
            Começar Agora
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
      </section>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="footer-brand-name flex flex-row items-center gap-2">
              <img src={logo} alt="logo" className="w-12 h-12" />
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
                <a href="#idiomas">Idiomas</a>
              </li>
              <li>
                <a href="#how-it-works">Como Funciona</a>
              </li>
              <li>
                <a href="#cta">Comece já</a>
              </li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>IDIOMAS</h4>
            <ul>
              <li>
                <a href="#">Inglês</a>
              </li>
              <li>
                <a href="#">Espanhol</a>
              </li>
              <li>
                <a href="#">Francês</a>
              </li>
              <li>
                <a href="#">Italiano</a>
              </li>
              <li>
                <a href="#">Alemão</a>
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
    </>
  );
};

export default Index;
