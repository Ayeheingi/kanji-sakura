"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePreferences } from "./PreferencesProvider";
import LanguageSelector from "./LanguageSelector";
import Avatar from "./Avatar";
import Icon, { type IconName } from "./Icon";
import { useText } from "./Text";
import { useCurrentLevel } from "../data/level";
import { useProfile } from "../data/profile";
import SakuraFlower from "./SakuraFlower";
import ThemeToggle from "./ThemeToggle";

type Props = {
  level?: string;
};

export default function SiteHeader({ level: pageLevel }: Props) {
  const currentLevel = useCurrentLevel();
  const level = pageLevel || currentLevel;
  const { t } = usePreferences();
  const text = useText();
  const profile = useProfile();
  const suffix = level ? `?level=${level}` : "";
  const quizHref = level
    ? `/quiz?mode=word-reading&level=${level}`
    : "/quiz?mode=word-reading&level=N5";
  const practiceHref = level ? `/practice?level=${level}` : "/practice?level=N5";

  const pathname = usePathname();
  const tabs: {
    href: string;
    path: string;
    icon: IconName;
    label: string;
  }[] = [
    { href: `/learn${suffix}`, path: "/learn", icon: "learn", label: t("learn") },
    { href: `/words${suffix}`, path: "/words", icon: "words", label: t("words") },
    { href: practiceHref, path: "/practice", icon: "practice", label: t("practice") },
    { href: quizHref, path: "/quiz", icon: "quiz", label: t("quiz") },
    { href: "/search", path: "/search", icon: "search", label: t("search") },
  ];

  return (
    <>
    <header className="site-header sticky top-0 z-40 border-b border-rose-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 md:px-8">
        <Link href="/" aria-label={t("kanjiSakura")} className="flex items-center gap-2">
          <SakuraFlower className="h-8 w-8" />
          <span className="hidden whitespace-nowrap text-base min-[25rem]:block font-black sm:text-lg text-stone-950">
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
          <Link className="nav-link" href="/plan">
            {text("planTitle")}
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          <LanguageSelector />
          <ThemeToggle />
          <Link href="/profile" aria-label={text("profileTitle")}>
            <Avatar name={profile.avatar} className="h-10 w-10" />
          </Link>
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
            <Icon name={tab.icon} className="h-7 w-7" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
    </>
  );
}
