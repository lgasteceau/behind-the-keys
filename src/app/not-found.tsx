import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="lesson-shell not-found-shell">
      <header className="lesson-masthead">
        <span className="lesson-brand">Behind the Keys</span>
      </header>
      <section className="grid-board home-hero not-found-board" aria-labelledby="not-found-title">
        <h1 className="lesson-title" id="not-found-title">Page introuvable</h1>
        <p>Cette adresse ne correspond à aucune page du laboratoire.</p>
        <Link href="/" className="segment home-start">
          <ArrowLeft aria-hidden size={16} /> Revenir à l’accueil
        </Link>
      </section>
    </main>
  );
}
