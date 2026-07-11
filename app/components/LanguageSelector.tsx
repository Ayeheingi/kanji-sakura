"use client";

import { usePreferences, type AppLanguage } from "./PreferencesProvider";

const labels: Record<AppLanguage, string> = {
  en: "English",
  ja: "\u65e5\u672c\u8a9e",
  my: "\u1019\u103C\u1014\u103A\u1019\u102C",
};

export default function LanguageSelector() {
  const { language, setLanguage, t } = usePreferences();

  return (
    <label htmlFor="language-select">
      <span className="sr-only">{t("language")}</span>
      <select
        id="language-select"
        value={language}
        onChange={(event) => setLanguage(event.target.value as AppLanguage)}
        className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-black text-stone-800 outline-none transition hover:bg-stone-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
      >
        {(Object.keys(labels) as AppLanguage[]).map((item) => (
          <option key={item} value={item}>
            {labels[item]}
          </option>
        ))}
      </select>
    </label>
  );
}
