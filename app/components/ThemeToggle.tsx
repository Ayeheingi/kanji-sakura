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
      className="rounded-lg border border-stone-200 bg-white px-2 py-2 text-sm sm:px-3 font-black text-stone-800 transition hover:bg-stone-50"
    >
      {isDark ? t("light") : t("dark")}
    </button>
  );
}
