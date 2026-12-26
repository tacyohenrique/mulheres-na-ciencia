import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Link } from "wouter";
import { challenges } from "@/data/challenges";
import { scientists } from "@/data/scientists";
import { useProgress, resetProgress, storageWarning } from "@/lib/progress";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
export default function Achievements() {
  const { completed } = useProgress();
  const individualCount = completed.filter(
    (id) => !id.startsWith("geral:"),
  ).length;
  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <main className="challenge-page">
        <p className="challenge-eyebrow">Seu percurso</p>
        <h1>Minhas conquistas</h1>
        <p className="challenge-intro">
          {individualCount} de {challenges.length * 3} etapas concluídas. Cada
          investigação conecta pistas, evidências e aplicações.
        </p>
        <p>
          Salvas neste navegador e neste endereço. Atualizar a página preserva
          conquistas; outro aparelho, domínio ou limpeza dos dados do navegador
          começa um novo percurso.
        </p>
        {storageWarning() && <p role="alert">{storageWarning()}</p>}
        {completed.length === 0 && (
          <p>Escolha uma cientista para conquistar sua primeira etapa.</p>
        )}
        <section className="challenge-sheet" style={{ marginBlock: "2rem" }}>
          <h2>Jogos gerais</h2>
          {[
            ["identidade", "Quem é a cientista?"],
            ["memoria", "Memória das descobertas"],
            ["cronologia", "Antes ou depois?"],
            ["taxonomia", "Missão taxonomista"],
          ].map(([id, title]) => (
            <p key={id}>
              <Link className="challenge-link" href={`/desafios?jogo=${id}`}>
                {completed.includes("geral:" + id) ? "✓" : "○"} {title}
              </Link>
            </p>
          ))}
        </section>
        <div className="challenge-grid">
          {challenges.map((c) => {
            const s = scientists.find((s) => s.slug === c.slug)!;
            return (
              <Link
                className="challenge-sheet"
                key={c.slug}
                href={`/desafios?cientista=${c.slug}`}
              >
                <h2>{s.name}</h2>
                <p>
                  {["pistas", "investigar", "aplicar"]
                    .map(
                      (stage) =>
                        `${completed.includes(c.slug + ":" + stage) ? "✓" : "○"} ${stage}`,
                    )
                    .join(" · ")}
                </p>
                <span>Jogar →</span>
              </Link>
            );
          })}
        </div>
        <AlertDialog>
          <AlertDialogTrigger
            className="challenge-link"
            disabled={!completed.length}
          >
            Limpar conquistas deste navegador
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Limpar suas conquistas?</AlertDialogTitle>
              <AlertDialogDescription>
                As etapas registradas neste navegador serão apagadas. Você
                poderá jogar novamente para recuperá-las.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={resetProgress}>
                Limpar conquistas
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </main>
      <Footer />
    </div>
  );
}
