"use client";

import type { ReactNode } from "react";
import { explore } from "../data/explore";
import { findKanji } from "../data/kanjiList";

// Opens a kanji or a word in the side panel. The page itself stays as it is.
export default function ExploreButton({
  item,
  className = "",
  children,
}: {
  item: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button type="button" aria-haspopup="dialog" onClick={() => explore(item)} className={className}>
      {children}
    </button>
  );
}

// A word whose kanji can each be tapped.
export function TapWord({ word, className = "" }: { word: string; className?: string }) {
  return (
    <span lang="ja" className={className}>
      {Array.from(word).map((letter, index) =>
        findKanji(letter) ? (
          <ExploreButton
            key={index}
            item={`kanji:${letter}`}
            className="min-h-11 underline decoration-rose-200 decoration-2 underline-offset-8 hover:decoration-rose-700"
          >
            {letter}
          </ExploreButton>
        ) : (
          letter
        ),
      )}
    </span>
  );
}
