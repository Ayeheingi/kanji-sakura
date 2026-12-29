"use client";

import { chapterTitles } from "../data/chapterTitles";
import type { WordLevel } from "../data/levelWords";
import { usePreferences } from "./PreferencesProvider";

export default function ChapterTitle({
  level,
  chapter,
  className,
}: {
  level: string;
  chapter: number;
  className?: string;
}) {
  const { language } = usePreferences();
  const title = chapterTitles[level as WordLevel]?.[chapter - 1];

  return title ? <span className={className}>{title[language]}</span> : null;
}
