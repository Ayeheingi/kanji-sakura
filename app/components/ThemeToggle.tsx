"use client";

import Icon from "./Icon";
import { usePreferences } from "./PreferencesProvider";

export default function ThemeToggle() {
  const { theme, setTheme, t } = usePreferences();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      aria-label={isDark ? t("light") : t("dark")}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="rounded-lg border border-stone-200 bg-white p-2 text-stone-800 transition hover:bg-stone-50"
    >
      <Icon name={isDark ? "sun" : "moon"} />
    </button>
  );
}
