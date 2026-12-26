import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, Atom } from "lucide-react";
const links = [
  ["/cientistas", "Cientistas"],
  ["/universo", "Universo"],
  ["/desafios", "Desafios"],
  ["/linha-do-tempo", "Linha do tempo"],
  ["/comunidade", "Comunidade"],
  ["/conquistas", "Conquistas"],
];
export default function Navbar() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return (
    <nav className="science-nav" aria-label="Navegação principal">
      <Link href="/" className="science-logo">
        <Atom aria-hidden="true" />
        <span>
          Mulheres<small>na ciência</small>
        </span>
      </Link>
      <button
        className="science-menu"
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        aria-expanded={open}
        aria-controls="science-links"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <div
        id="science-links"
        className={`science-links ${open ? "is-open" : ""}`}
      >
        {links.map(([url, label]) => (
          <Link
            key={url}
            href={url}
            aria-current={location === url ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
