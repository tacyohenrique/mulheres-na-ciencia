import { Link } from "wouter";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
const unesco = "https://www.uis.unesco.org/en/2026-rd-data-release";
const nobel =
  "https://www.nobelprize.org/prizes/lists/nobel-prize-awarded-women/";
export default function GenderScience() {
  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <main className="challenge-page">
        <p className="challenge-eyebrow">Participação e reconhecimento</p>
        <h1>Gênero & Ciência</h1>
        <p className="challenge-intro">
          Conhecer as descobertas também é conhecer quem teve acesso à pesquisa
          e quem recebeu crédito por ela.
        </p>
        <div className="challenge-grid">
          <section className="challenge-sheet">
            <p className="challenge-eyebrow">UNESCO UIS · dados de 2023</p>
            <h2>31,4%</h2>
            <p>
              Participação de mulheres entre pesquisadores no mundo. O
              levantamento de 2026 compara esse valor com 29,5% em 2013.
            </p>
            <p>
              É uma medida global; ela não representa automaticamente cada país,
              profissão ou área de estudo.
            </p>
            <a
              href={unesco}
              target="_blank"
              rel="noopener noreferrer"
              className="challenge-link"
            >
              Consultar dados e metodologia →
            </a>
          </section>
          <section className="challenge-sheet">
            <p className="challenge-eyebrow">Prêmio Nobel · 1901–2026</p>
            <h2>69 mulheres</h2>
            <p>
              Receberam 70 premiações, incluindo o prêmio de Ciências Econômicas
              em memória de Alfred Nobel. Marie Curie recebeu duas.
            </p>
            <p>
              A lista inclui também Literatura e Paz. Prêmios são uma forma de
              reconhecimento e não medem toda a contribuição das mulheres à
              ciência.
            </p>
            <a
              href={nobel}
              target="_blank"
              rel="noopener noreferrer"
              className="challenge-link"
            >
              Consultar a lista oficial →
            </a>
          </section>
        </div>
        <section className="challenge-sheet" style={{ marginTop: "2rem" }}>
          <h2>Descoberta, equipe e reconhecimento</h2>
          <p>
            Emmy Noether, Rosalind Franklin e Chien-Shiung Wu ajudam a discutir
            diferentes formas de exclusão e de distribuição de crédito. Cada
            história precisa de seu contexto e de fontes.
          </p>
          <p>
            Nos perfis, compare a contribuição, os colaboradores e o
            reconhecimento recebido. Uma descoberta não deixa de ser relevante
            porque sua autora não ganhou um Nobel.
          </p>
          <Link href="/cientistas" className="challenge-link">
            Explorar as histórias e suas fontes →
          </Link>
        </section>
        <section className="challenge-sheet" style={{ marginTop: "2rem" }}>
          <h2>Uma conversa para a estação</h2>
          <ol className="clue-list">
            <li>Qual cientista você conheceu hoje?</li>
            <li>Como a contribuição dela aparece no cotidiano?</li>
            <li>
              Que professora, estudante ou profissional da sua comunidade você
              gostaria de apresentar?
            </li>
          </ol>
          <Link href="/comunidade" className="challenge-link">
            Conhecer o destaque de Helcy →
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
