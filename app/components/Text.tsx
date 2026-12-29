"use client";

import { uiText, type UiKey } from "../data/uiText";
import { chapterTitles } from "../data/chapterTitles";
import type { WordLevel } from "../data/levelWords";
import { usePreferences } from "./PreferencesProvider";

type Values = Record<string, string | number>;

export function useText() {
  const { language } = usePreferences();

  return (key: UiKey, values: Values = {}) =>
    uiText[key][language].replace(/\{(\w+)\}/g, (match, name: string) => {
      const value = values[name];
      return typeof value === "number"
        ? value.toLocaleString("en-US")
        : (value ?? match);
    });
}

// Lets pages built on the server show text in the chosen language.
export default function Text({ k, ...values }: { k: UiKey } & Values) {
  return useText()(k, values);
}

export function ChapterOptions({ level }: { level: WordLevel }) {
  const { language } = usePreferences();
  const text = useText();

  return (
    <>
      <option value={0}>{text("allChapters")}</option>
      {chapterTitles[level]?.map((title, index) => (
        <option key={index} value={index + 1}>
          {index + 1}. {title[language]}
        </option>
      ))}
    </>
  );
}
