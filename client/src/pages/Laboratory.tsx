import { Link, useSearch } from "wouter";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { GeneralGames, generalGames } from "@/components/GeneralGames";
import ChallengePlayer from "@/components/ChallengePlayer";
import { challenges } from "@/data/challenges";
import { scientists, getScientistImage } from "@/data/scientists";
import { useProgress } from "@/lib/progress";
export default function Laboratory() {
  const params = new URLSearchParams(useSearch());
  const slug = params.get("cientista");
  const mode = params.get("jogo");
  const game = generalGames.find((g) => g.id === mode);
  const active = challenges.find((c) => c.slug === slug);
  const progress = useProgress();
  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <main className="challenge-page">
        <p className="challenge-eyebrow">Estação 5 · Ciência em ação</p>
        <h1>Desafios das cientistas</h1>
        <p className="challenge-intro">
          Investigue pistas, tome uma decisão e descubra como a ciência aparece
          no cotidiano. Cada cientista tem sua própria investigação.
        </p>
        {mode && !game && (
          <p role="status">
            Este jogo não foi encontrado. Escolha uma atividade abaixo.
          </p>
        )}
        {slug && !active && (
          <p role="status">
            Esta investigação não foi encontrada. Escolha uma cientista abaixo.
          </p>
        )}
        {game ? (
          <>
            <Link className="challenge-link" href="/desafios">
              ← Todos os desafios
            </Link>
            <GeneralGames key={game.id} mode={game.id} />
          </>
        ) : active ? (
          <>
            <Link className="challenge-link" href="/desafios">
              ← Todos os desafios
            </Link>
            <ChallengePlayer key={active.slug} slug={active.slug} />
          </>
        ) : (
          <>
            <section
              className="challenge-sheet"
              style={{ marginBottom: "2rem" }}
            >
              <h2>Escolha seu percurso</h2>
              <p>
                Percurso de cerca de 5 minutos: 2 minutos de apresentação, um
                jogo curto e uma conversa sobre ciência no cotidiano. Com 8–10
                minutos, explore também a linha do tempo e a ciência da
                comunidade.
              </p>
              <p>Os tempos são estimativas; jogar tudo é opcional.</p>
              <Link className="challenge-link" href="/universo">
                Encontrar a estrela de Helcy e explorar o universo →
              </Link>
            </section>
            <h2 className="font-display text-2xl text-white mb-4">
              Jogos para descobrir várias cientistas
            </h2>
            <div className="challenge-grid">
              {generalGames.map((g) => (
                <Link
                  key={g.id}
                  className="challenge-sheet"
                  href={`/desafios?jogo=${g.id}`}
                >
                  <p className="challenge-eyebrow">
                    {g.time} · atividade geral
                  </p>
                  <h3>{g.title}</h3>
                  <p>{g.description}</p>
                  <span className="challenge-link">
                    {progress.completed.includes("geral:" + g.id)
                      ? "✓ Concluído · Jogar de novo"
                      : "Jogar →"}
                  </span>
                </Link>
              ))}
            </div>
            <h2 className="font-display text-2xl text-white my-8">
              Investigações por cientista
            </h2>
            <p className="mb-6">
              Aqui você já escolheu a cientista. A etapa de pistas retoma sua
              trajetória; as etapas seguintes investigam seu trabalho e
              aplicações.
            </p>
            <div className="challenge-grid">
              {challenges.map((c) => {
                const s = scientists.find((s) => s.slug === c.slug)!;
                const completed = progress.completed.filter((id) =>
                  id.startsWith(c.slug + ":"),
                ).length;
                return (
                  <Link
                    href={`/desafios?cientista=${c.slug}`}
                    key={c.slug}
                    className="challenge-card"
                  >
                    <img src={getScientistImage(s)} alt="" loading="lazy" />
                    <div>
                      <p className="challenge-eyebrow">{s.fieldCategory}</p>
                      <h2>{c.title}</h2>
                      <p>{s.name}</p>
                      <span>
                        {completed === 3
                          ? "✓ Concluído"
                          : `${completed}/3 etapas`}{" "}
                        · Jogar →
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
        <p className="challenge-footnote">
          Sem conta. Conquistas concluídas ficam neste navegador; a partida em
          andamento recomeça ao atualizar a página.
        </p>
      </main>
      <Footer />
    </div>
  );
}
