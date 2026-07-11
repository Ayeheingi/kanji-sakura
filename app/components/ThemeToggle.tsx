"use client";

import { usePreferences } from "./PreferencesProvider";

export default function ThemeToggle() {
  const { theme, setTheme, t } = usePreferences();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      aria-label={t("theme")}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-black text-stone-800 transition hover:bg-stone-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
    >
      {isDark ? t("light") : t("dark")}
    </button>
  );
}
