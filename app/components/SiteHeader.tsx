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

const studyPaths = ["/learn", "/study", "/words", "/practice", "/quiz", "/plan", "/guide", "/chapter"];

export default function SiteHeader({ level: pageLevel }: Props) {
  const currentLevel = useCurrentLevel();
  const level = pageLevel || currentLevel;
  const { t } = usePreferences();
  const text = useText();
  const profile = useProfile();
  const studyHref = level ? `/learn?level=${level}` : "/learn";

  const pathname = usePathname();
  const tabs: { href: string; paths: string[]; icon: IconName; label: string }[] = [
    { href: "/", paths: [], icon: "home", label: t("home") },
    { href: studyHref, paths: studyPaths, icon: "learn", label: t("learn") },
    { href: "/review", paths: ["/review", "/today", "/write"], icon: "review", label: text("reviewTitle") },
    { href: "/search", paths: ["/search"], icon: "search", label: t("search") },
    {
      href: "/profile",
      paths: ["/profile", "/account", "/summary", "/saved", "/stats"],
      icon: "profile",
      label: text("profileTab"),
    },
  ];
  const isActive = ({ href, paths }: { href: string; paths: string[] }) =>
    href === "/" ? pathname === "/" : paths.some((path) => pathname.startsWith(path));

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
          {tabs.slice(0, 4).map((tab) => (
            <Link
              key={tab.icon}
              className="nav-link"
              href={tab.href}
              aria-current={isActive(tab) ? "page" : undefined}
            >
              {tab.label}
            </Link>
          ))}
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
        const active = isActive(tab);

        return (
          <Link
            key={tab.icon}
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
