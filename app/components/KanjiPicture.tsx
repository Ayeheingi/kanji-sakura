"use client";

import { useEffect, useState } from "react";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const loads = new Map<string, Promise<string[]>>();

// The strokes of a kanji, in writing order. A failed load is tried again later.
export function loadStrokes(kanji: string) {
  let load = loads.get(kanji);
  if (!load) {
    load = fetch(`${base}/strokes/${kanji.codePointAt(0)!.toString(16)}.json`).then((response) => {
      if (!response.ok) {
        throw new Error("missing");
      }
      return response.json() as Promise<string[]>;
    });
    load.catch(() => loads.delete(kanji));
    loads.set(kanji, load);
  }
  return load;
}

// A kanji with some of its strokes in colour. Without a connection it is shown
// as plain text, without the colour.
export default function KanjiPicture({
  kanji,
  marked,
  className = "h-20 w-20",
}: {
  kanji: string;
  marked: number[];
  className?: string;
}) {
  const [strokes, setStrokes] = useState<string[] | null>(null);

  useEffect(() => {
    let here = true;
    loadStrokes(kanji).then(
      (paths) => here && setStrokes(paths),
      () => {},
    );
    return () => {
      here = false;
    };
  }, [kanji]);

  if (!strokes) {
    return (
      <span className={`flex items-center justify-center text-5xl font-black leading-none ${className}`}>
        {kanji}
      </span>
    );
  }

  return (
    <svg viewBox="0 0 109 109" role="img" aria-label={kanji} className={className}>
      {strokes.map((path, index) => (
        <path
          key={index}
          d={path}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={marked.includes(index + 1) ? 7 : 5}
          className={marked.includes(index + 1) ? "stroke-rose-700" : "stroke-stone-400"}
        />
      ))}
    </svg>
  );
}
