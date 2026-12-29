"use client";

import { n5ChapterTitles } from "../data/n5ChapterTitles";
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
  const title = level === "N5" ? n5ChapterTitles[chapter - 1] : undefined;

  return title ? <span className={className}>{title[language]}</span> : null;
}
