"use client";

import { useMusicStore } from "@/store/useMusicStore";
import { translations } from "@/data/i18n";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  const t = useMusicStore((state) => translations[state.locale]);
  return (
    <main className="lesson-shell not-found-shell">
      <header className="lesson-masthead">
        <span className="lesson-brand">Behind the Keys</span>
      </header>
      <section className="grid-board home-hero not-found-board" aria-labelledby="not-found-title">
        <h1 className="lesson-title" id="not-found-title">{t.notFound}</h1>
        <p>{t.notFoundDescription}</p>
        <Link href="/" className="segment home-start">
          <ArrowLeft aria-hidden size={16} /> {t.backHome}
        </Link>
      </section>
    </main>
  );
}
