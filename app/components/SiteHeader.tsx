"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePreferences } from "./PreferencesProvider";
import LanguageSelector from "./LanguageSelector";
import SakuraFlower from "./SakuraFlower";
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

  const pathname = usePathname();
  const tabs = [
    { href: `/learn${suffix}`, path: "/learn", icon: "\u5b66", label: t("learn") },
    { href: `/words${suffix}`, path: "/words", icon: "\u8a9e", label: t("words") },
    { href: practiceHref, path: "/practice", icon: "\u7df4", label: t("practice") },
    { href: quizHref, path: "/quiz", icon: "\u554f", label: t("quiz") },
    { href: "/search", path: "/search", icon: "\u691c", label: t("search") },
  ];

  return (
    <>
    <header className="site-header sticky top-0 z-40 border-b border-rose-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 md:px-8">
        <Link href="/" className="flex items-center gap-2">
          <SakuraFlower className="h-8 w-8" />
          <span className="whitespace-nowrap text-base font-black sm:text-lg text-stone-950">
            {t("kanjiSakura")}
          </span>
        </Link>

        <nav className="hidden flex-wrap items-center gap-2 md:flex" aria-label="Site navigation">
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

        <div className="flex shrink-0 items-center gap-1.5">
          <LanguageSelector />
          <ThemeToggle />
        </div>
      </div>
    </header>

    <nav
      aria-label="App navigation"
      className="tab-bar fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-rose-200 bg-white md:hidden"
    >
      {tabs.map((tab) => {
        const active = pathname.startsWith(tab.path);

        return (
          <Link
            key={tab.path}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-center text-[11px] font-bold leading-tight ${
              active
                ? "text-rose-800"
                : "text-stone-500"
            }`}
          >
            <span aria-hidden="true" className="text-lg font-black leading-none">
              {tab.icon}
            </span>
            {tab.label}
          </Link>
        );
      })}
    </nav>
    </>
  );
}
