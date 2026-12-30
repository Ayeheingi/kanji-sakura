"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ThemeMode = "light" | "dark";
export type AppLanguage = "en" | "ja" | "my";

type PreferencesContextValue = {
  theme: ThemeMode;
  language: AppLanguage;
  setTheme: (theme: ThemeMode) => void;
  setLanguage: (language: AppLanguage) => void;
  t: (key: TranslationKey) => string;
};

export type TranslationKey =
  | "home"
  | "learn"
  | "words"
  | "practice"
  | "quiz"
  | "search"
  | "summary"
  | "theme"
  | "language"
  | "light"
  | "dark"
  | "chooseLevel"
  | "chapter"
  | "chapters"
  | "openBook"
  | "kanjiSakura"
  | "tagline";

const translations: Record<AppLanguage, Record<TranslationKey, string>> = {
  en: {
    home: "Home",
    learn: "Learn",
    words: "Words",
    practice: "Practice",
    quiz: "Quiz",
    search: "Search",
    summary: "Summary",
    theme: "Theme",
    language: "Language",
    light: "Light",
    dark: "Dark",
    chooseLevel: "Choose Level",
    chapter: "Chapter",
    chapters: "Chapters",
    openBook: "Open Book",
    kanjiSakura: "Kanji Sakura",
    tagline: "JLPT Kanji Learning",
  },
  ja: {
    home: "\u30db\u30fc\u30e0",
    learn: "\u5b66\u7fd2",
    words: "\u5358\u8a9e",
    practice: "\u7df4\u7fd2",
    quiz: "\u30c6\u30b9\u30c8",
    search: "\u691c\u7d22",
    summary: "\u6982\u8981",
    theme: "\u30c6\u30fc\u30de",
    language: "\u8a00\u8a9e",
    light: "\u30e9\u30a4\u30c8",
    dark: "\u30c0\u30fc\u30af",
    chooseLevel: "\u30ec\u30d9\u30eb\u9078\u629e",
    chapter: "\u7ae0",
    chapters: "\u7ae0\u4e00\u89a7",
    openBook: "\u958b\u304f",
    kanjiSakura: "Kanji Sakura",
    tagline: "JLPT\u6f22\u5b57\u5b66\u7fd2",
  },
  my: {
    home: "\u1015\u1004\u103A\u1019",
    learn: "\u101C\u1031\u1037\u101C\u102C",
    words: "\u1005\u1000\u102C\u1038\u101C\u102F\u1036\u1038",
    practice: "\u101C\u1031\u1037\u1000\u103B\u1004\u1037\u103A",
    quiz: "\u1005\u102C\u1019\u1031\u1038\u1015\u103D\u1032",
    search: "\u101B\u103E\u102C\u1016\u103D\u1031",
    summary: "\u1021\u1000\u103B\u1009\u103A\u1038\u1001\u103B\u102F\u1015\u103A",
    theme: "\u1021\u101B\u1031\u102C\u1004\u103A",
    language: "\u1018\u102c\u101e\u102c\u1005\u1000\u102c\u1038",
    light: "\u1021\u101C\u1004\u103A\u1038",
    dark: "\u1021\u1019\u103E\u1031\u102C\u1004\u103A",
    chooseLevel: "Level \u101B\u103D\u1031\u1038\u101B\u1014\u103A",
    chapter: "Chapter",
    chapters: "Chapter \u1019\u103B\u102C\u1038",
    openBook: "\u1016\u103D\u1004\u1037\u103A\u101B\u1014\u103A",
    kanjiSakura: "Kanji Sakura",
    tagline: "JLPT \u1000\u1014\u103A\u1002\u103B\u102E\u101C\u1031\u1037\u101C\u102C\u101B\u1031\u1038",
  },
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function getInitialTheme(): ThemeMode {
  if (typeof window === "undefined") {
    return "light";
  }

  const storedTheme = window.localStorage.getItem("kanji-sakura-theme");
  if (storedTheme === "light" || storedTheme === "dark") {
    return storedTheme;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getInitialLanguage(): AppLanguage {
  if (typeof window === "undefined") {
    return "en";
  }

  const storedLanguage = window.localStorage.getItem("kanji-sakura-language");
  if (storedLanguage === "ja" || storedLanguage === "my" || storedLanguage === "en") {
    return storedLanguage;
  }

  const deviceLanguage = window.navigator.language.slice(0, 2);
  return deviceLanguage === "ja" || deviceLanguage === "my"
    ? deviceLanguage
    : "en";
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [language, setLanguageState] = useState<AppLanguage>("en");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setThemeState(getInitialTheme());
      setLanguageState(getInitialLanguage());
      setReady(true);
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }

    // Colours must change together: half-way, light text can lie on a light card.
    const root = document.documentElement;
    root.classList.add("theme-changing");
    root.dataset.theme = theme;
    root.classList.toggle("dark", theme === "dark");
    void root.offsetHeight;
    window.requestAnimationFrame(() => root.classList.remove("theme-changing"));
    window.localStorage.setItem("kanji-sakura-theme", theme);
  }, [ready, theme]);

  useEffect(() => {
    if (!ready) {
      return;
    }

    document.documentElement.lang = language === "my" ? "my" : language;
    window.localStorage.setItem("kanji-sakura-language", language);
  }, [language, ready]);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      theme,
      language,
      setTheme: setThemeState,
      setLanguage: setLanguageState,
      t: (key) => translations[language][key],
    }),
    [language, theme],
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);

  if (!context) {
    throw new Error("usePreferences must be used inside PreferencesProvider");
  }

  return context;
}
