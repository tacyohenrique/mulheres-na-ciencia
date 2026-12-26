import { Link } from "wouter";
export default function Footer() {
  return (
    <footer className="science-footer">
      <div>
        <strong>Mulheres na Ciência</strong>
        <p>Ciência Delas · Estação 5 · SNCT 2026</p>
      </div>
      <div>
        <Link href="/cientistas">Cientistas</Link>
        <Link href="/desafios">Desafios</Link>
        <Link href="/conteudos">Conteúdos e QR Codes</Link>
        <Link href="/genero-e-ciencia">Gênero e ciência</Link>
        <Link href="/universo">Universo</Link>
      </div>
    </footer>
  );
}
