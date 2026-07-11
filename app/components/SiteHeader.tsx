"use client";

import Link from "next/link";
import { usePreferences } from "./PreferencesProvider";
import LanguageSelector from "./LanguageSelector";
import ThemeToggle from "./ThemeToggle";

type Props = {
  level?: string;
};

export default function SiteHeader({ level }: Props) {
  const { t } = usePreferences();
  const suffix = level ? `?level=${level}` : "";
  const quizHref = level
    ? `/quiz?mode=word-reading&level=${level}`
    : "/quiz?mode=word-reading&level=N5";
  const practiceHref = level ? `/practice?level=${level}` : "/practice?level=N5";

  return (
    <header className="sticky top-0 z-40 border-b border-white/70 bg-white/86 shadow-sm backdrop-blur dark:border-slate-700/70 dark:bg-slate-950/86">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3 md:px-8">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-lg font-black text-stone-950 dark:text-slate-50">
            {t("kanjiSakura")}
          </span>
          <span className="hidden text-xs font-black uppercase tracking-wide text-stone-500 dark:text-slate-400 sm:inline">
            {t("tagline")}
          </span>
        </Link>

        <nav className="flex flex-wrap items-center gap-2" aria-label="Site navigation">
          <Link className="nav-link" href="/">
            {t("home")}
          </Link>
          <Link className="nav-link" href={`/learn${suffix}`}>
            {t("learn")}
          </Link>
          <Link className="nav-link" href={`/words${suffix}`}>
            {t("words")}
          </Link>
          <Link className="nav-link" href={practiceHref}>
            {t("practice")}
          </Link>
          <Link className="nav-link" href={quizHref}>
            {t("quiz")}
          </Link>
          <Link className="nav-link" href="/search">
            {t("search")}
          </Link>
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          <LanguageSelector />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
