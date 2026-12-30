"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { normalize, normalizeReading } from "../data/answers";
import { kanjiHref, kanjiList } from "../data/kanjiList";
import { levelThemes } from "../data/levelThemes";
import { allLevelWords } from "../data/levelWords";
import Meaning, { MeaningIn } from "./Meaning";
import { useText } from "./Text";

const LIMIT = 30;

// 0 = exact match, 1 = starts with, 2 = contains, -1 = no match.
function rank(value: string, reading: string, texts: string[], readings: string[]) {
  let best = -1;
  const check = (text: string, wanted: string) => {
    const at = wanted ? text.indexOf(wanted) : -1;
    if (at < 0) {
      return;
    }
    const score = text === wanted ? 0 : at === 0 ? 1 : 2;
    best = best < 0 ? score : Math.min(best, score);
  };

  texts.forEach((text) => check(normalize(text), value));
  readings.forEach((text) => check(normalizeReading(text), reading));
  return best;
}

function search<T>(items: T[], score: (item: T) => number) {
  return items
    .map((item) => ({ item, score: score(item) }))
    .filter((result) => result.score >= 0)
    .sort((left, right) => left.score - right.score)
    .map((result) => result.item);
}

export default function KanjiOnlySearch() {
  const text = useText();
  const [query, setQuery] = useState("");
  const value = normalize(useDeferredValue(query));
  const reading = normalizeReading(value);

  const kanjiMatches = useMemo(
    () =>
      value
        ? search(kanjiList, (item) =>
            value.includes(item.kanji)
              ? 0
              : rank(
                  value,
                  reading,
                  [...item.meaning.split(", "), item.meaningMM],
                  `${item.onyomi}\u3001${item.kunyomi}`.split("\u3001"),
                ),
          )
        : kanjiList,
    [reading, value],
  );

  const wordMatches = useMemo(
    () =>
      value
        ? search(allLevelWords, (item) =>
            rank(value, reading, [item.word, ...item.meanings], [item.reading]),
          )
        : allLevelWords,
    [reading, value],
  );

  const kanjiResults = kanjiMatches.slice(0, value ? LIMIT : 10);
  const wordResults = wordMatches.slice(0, value ? LIMIT : 10);

  return (
    <section className="mt-5">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label={text("searchTitle")}
        autoComplete="off"
        className="w-full rounded-2xl border border-rose-300 bg-white px-4 py-4 text-lg text-stone-950 outline-none transition focus:border-rose-700 focus:ring-4 focus:ring-rose-100"
        placeholder={text("searchHint")}
      />

      {!kanjiMatches.length && !wordMatches.length ? (
        <p className="mt-6 text-center font-bold text-stone-600">
          {text("noResult")}
        </p>
      ) : null}

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-black text-stone-950">{text("kanji")}</h2>
            <span className="text-sm font-semibold text-stone-500">
              {text("resultCount", {
                n: kanjiResults.length,
                total: kanjiMatches.length,
              })}
            </span>
          </div>
          <div className="mt-3 grid gap-2">
            {kanjiResults.map((item) => (
              <Link
                key={item.kanji}
                href={kanjiHref(item)}
                className={`flex items-center gap-3 rounded-lg border p-3 transition ${levelThemes[item.level].panel} ${levelThemes[item.level].hoverBorder}`}
              >
                <span className="font-serif text-4xl font-black text-stone-950">
                  {item.kanji}
                </span>
                <span>
                  <MeaningIn language="en">
                    <span className="block font-bold text-stone-950">{item.meaning}</span>
                  </MeaningIn>
                  <MeaningIn language="my">
                    <span className="block text-sm font-semibold leading-7 text-stone-700">
                      {item.meaningMM}
                    </span>
                  </MeaningIn>
                  <span className={`mt-1 inline-block rounded-md px-2 py-0.5 text-xs font-bold ${levelThemes[item.level].badge}`}>
                    {item.level}
                  </span>
                  <span className="mt-1 block text-sm text-stone-500">
                    {[item.onyomi, item.kunyomi].filter(Boolean).join(" / ")}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-black text-stone-950">{text("wordsHeading")}</h2>
            <span className="text-sm font-semibold text-stone-500">
              {text("resultCount", {
                n: wordResults.length,
                total: wordMatches.length,
              })}
            </span>
          </div>
          <div className="mt-3 grid gap-2">
            {wordResults.map((item) => (
              <Link
                key={item.slug}
                href={`/words/${item.slug}`}
                className={`rounded-lg border p-3 transition ${levelThemes[item.level].panel} ${levelThemes[item.level].hoverBorder}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span>
                    <span className="block text-xl font-black text-stone-950">
                      {item.word}
                    </span>
                    <span className={`block text-sm font-semibold ${levelThemes[item.level].accentText}`}>
                      {item.reading}
                    </span>
                  </span>
                  <span className={`rounded-md px-2 py-1 text-xs font-bold ${levelThemes[item.level].badge}`}>
                    {item.level}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-stone-600">
                  <Meaning of={item.meanings} />
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
