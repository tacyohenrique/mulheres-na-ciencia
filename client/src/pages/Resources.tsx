import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Link } from "wouter";
const resources = [
  {
    id: "katherine",
    title: "Katherine Johnson",
    source: "NASA · perfil e história",
    url: "https://www.nasa.gov/katherine-johnson/",
  },
  {
    id: "mae",
    title: "Mae Jemison",
    source: "NASA · trajetória e missão espacial",
    url: "https://www.nasa.gov/former-astronaut-mae-c-jemison/",
  },
  {
    id: "ada",
    title: "Ada Lovelace",
    source: "Computer History Museum · Máquina Analítica",
    url: "https://www.computerhistory.org/babbage/adalovelace",
  },
  {
    id: "aip",
    title: "Mulheres na física",
    source: "American Institute of Physics · guias educativos",
    url: "https://www.aip.org/history/teaching-guides",
  },
];
export default function Resources() {
  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <main className="challenge-page">
        <p className="challenge-eyebrow">Estação 5 · Continue a descoberta</p>
        <h1>Conteúdos para explorar</h1>
        <p className="challenge-intro">
          Abra as fontes ou escaneie o QR Code para continuar no celular. Os
          conteúdos externos estão em inglês e precisam de internet.
        </p>
        <div className="challenge-grid">
          {resources.map((r) => (
            <article className="challenge-sheet" key={r.id}>
              <p className="challenge-eyebrow">{r.source}</p>
              <h2>{r.title}</h2>
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="challenge-link"
              >
                Abrir conteúdo de {r.title} ↗
              </a>
              <img
                src={`/qr/${r.id}.svg`}
                alt={`QR Code para o conteúdo de ${r.title}`}
                width="180"
                height="180"
                loading="lazy"
                style={{
                  marginTop: "1rem",
                  background: "white",
                  maxWidth: "100%",
                }}
              />
            </article>
          ))}
        </div>
        <section className="challenge-sheet" style={{ marginTop: "2rem" }}>
          <h2>Ciência Delas durante o circuito</h2>
          <p>
            Use estas conexões para conversar com as equipes das outras
            estações:
          </p>
          <ul className="clue-list">
            <li>
              IA e computação: algoritmos de Ada Lovelace e tradução de
              programas com Grace Hopper.
            </li>
            <li>
              IoT: coordenação de sinais e frequências na história de Hedy
              Lamarr.
            </li>
            <li>
              Impressão 3D e fabricação digital: transforme estruturas estudadas
              por Rosalind Franklin e Dorothy Hodgkin em modelos para explicar
              forma e função.
            </li>
            <li>
              Cultura maker: planeje, compare e registre resultados, como nos
              desafios de investigação.
            </li>
          </ul>
          <p>
            São propostas de atividades para a mostra, relacionando
            contribuições históricas a ferramentas atuais.
          </p>
          <Link href="/desafios" className="challenge-link">
            Explorar os desafios →
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
