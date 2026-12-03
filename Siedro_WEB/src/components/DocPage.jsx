import { useEffect, useState } from "react";
import PageLayout from "./PageLayout";

const DocPage = ({ badge, titulo, subtitulo, atualizadoEm, secoes }) => {
  const [ativa, setAtiva] = useState(secoes[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visivel = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];

        if (visivel) setAtiva(visivel.target.id);
      },
      { rootMargin: "-88px 0px -70% 0px", threshold: 0 },
    );

    secoes.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [secoes]);

  return (
    <PageLayout>
      <section className="doc-hero">
        <div className="doc-hero-orb"></div>
        <div className="doc-hero-content animate-fade-up">
          <span className="section-badge">{badge}</span>
          <h1 className="doc-hero-title">{titulo}</h1>
          <p className="doc-hero-subtitle">{subtitulo}</p>
          <p className="doc-hero-data">
            Última atualização: <strong>{atualizadoEm}</strong>
          </p>
        </div>
      </section>

      <section className="doc-body">
        <aside className="doc-indice">
          <p className="doc-indice-titulo">NESTA PÁGINA</p>
          <ul>
            {secoes.map((secao, i) => (
              <li key={secao.id}>
                <a
                  href={`#${secao.id}`}
                  className={ativa === secao.id ? "ativo" : ""}
                >
                  <span className="doc-indice-num">{i + 1}</span>
                  {secao.titulo}
                </a>
              </li>
            ))}
          </ul>
        </aside>

        <article className="doc-conteudo">
          {secoes.map((secao, i) => (
            <section key={secao.id} id={secao.id} className="doc-secao">
              <h2>
                <span className="doc-secao-num">{i + 1}</span>
                {secao.titulo}
              </h2>
              {secao.conteudo}
            </section>
          ))}

          <div className="doc-contato-box">
            <h3>Ficou alguma dúvida?</h3>
            <p>
              Se algo aqui não ficou claro, ou se você quer exercer algum dos
              direitos descritos neste documento, fale com a gente.
            </p>
            <a href="/contato" className="btn btn-primary">
              Falar com o suporte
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
        </article>
      </section>
    </PageLayout>
  );
};

export default DocPage;
