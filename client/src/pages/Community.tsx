import { Link } from "wouter";
import HelcyResearch from "./HelcyResearch";
export function HelcyHighlight() {
  return (
    <section className="helcy-highlight">
      <div>
        <p className="challenge-eyebrow">Ciência da nossa comunidade</p>
        <h2>Uma descoberta no nosso litoral.</h2>
        <p>Helcy Galindo · Professora e bióloga</p>
        <p>
          Com sua equipe, descreveu uma espécie de esponja marinha de Ponta de
          Pedras. Conheça a pesquisa, as imagens do artigo e as pistas que
          aparecem ao microscópio.
        </p>
        <Link href="/cientistas/helcy-galindo" className="challenge-link">
          Conhecer Helcy e sua pesquisa →
        </Link>
      </div>
      <img
        className="helcy-highlight-photo"
        src="/helcy/retrato.jpg"
        alt="Helcy Galindo junto a um microscópio"
        width="766"
        height="766"
        loading="lazy"
      />
    </section>
  );
}
export default function Community() {
  return <HelcyResearch />;
}
