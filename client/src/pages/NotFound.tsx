import { Link } from "wouter";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
export default function NotFound() {
  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <main className="challenge-page">
        <p className="challenge-eyebrow">404 · Fora de órbita</p>
        <h1>Página não encontrada</h1>
        <p>Escolha uma cientista para continuar sua exploração.</p>
        <Link href="/cientistas" className="cosmos-btn">
          Explorar cientistas
        </Link>
      </main>
      <Footer />
    </div>
  );
}
