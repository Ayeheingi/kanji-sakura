"use client";

import Link from "next/link";
import { lessonHref, usePlaces } from "../data/lesson";
import { findKanji, kanjiHref } from "../data/kanjiList";
import type { WordLevel } from "../data/levelWords";
import { useText } from "./Text";

type View = "focus" | "book" | "cards";

// The same place in the lesson, seen as one kanji, as a page or as a card.
export default function ViewSwitch({
  view,
  level,
  chapter,
  kanji,
}: {
  view: View;
  level: WordLevel;
  chapter: number;
  kanji?: string;
}) {
  const text = useText();
  const places = usePlaces();
  const left = findKanji(kanji ?? places[level]?.kanji ?? "");
  const item = left?.level === level && left.chapter === chapter ? left : undefined;
  const place = `level=${level}&chapter=${chapter}`;
  const views: { id: View; href: string }[] = [
    { id: "focus", href: item ? lessonHref(level, item) : `/study?${place}` },
    {
      id: "book",
      href: item
        ? kanjiHref(item)
        : `/learn/${level.toLowerCase()}/chapter/${chapter}`,
    },
    {
      id: "cards",
      href: `/practice?${place}${item ? `&kanji=${item.kanji}` : ""}`,
    },
  ];

  return (
    <nav
      aria-label={text("viewSwitch")}
      className="grid grid-cols-3 gap-1 rounded-2xl bg-rose-100 p-1"
    >
      {views.map(({ id, href }) => (
        <Link
          key={id}
          href={href}
          aria-current={id === view ? "page" : undefined}
          className={`flex min-h-11 items-center justify-center rounded-xl px-2 py-1 text-center text-sm font-black ${
            id === view ? "bg-white text-rose-800" : "text-stone-700"
          }`}
        >
          {text(`view_${id}`)}
        </Link>
      ))}
    </nav>
  );
}
