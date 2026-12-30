"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { normalize, normalizeReading } from "../data/answers";
import { kanjiItem, wordItem } from "../data/itemKeys";
import { radicals } from "../data/kanjiParts";
import { kanjiList } from "../data/kanjiList";
import { levelThemes } from "../data/levelThemes";
import { allLevelWords, wordLevels, type WordLevel } from "../data/levelWords";
import { withRadical } from "../data/relations";
import BookmarkButton from "./BookmarkButton";
import ExploreButton from "./ExploreButton";
import Meaning, { MeaningIn } from "./Meaning";
import { usePreferences } from "./PreferencesProvider";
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
  const [level, setLevel] = useState<WordLevel | "">("");
  const [radical, setRadical] = useState(0);
  const [pages, setPages] = useState(1);
  const { language } = usePreferences();
  const value = normalize(useDeferredValue(query));
  const reading = normalizeReading(value);

  // The level and the radical narrow down whatever was typed.
  const [kanjiPool, wordPool] = useMemo(() => {
    const inLevel = (item: { level: WordLevel }) => !level || item.level === level;
    const kanji = (radical ? withRadical(radical) : kanjiList).filter(inLevel);
    return [
      kanji,
      radical
        ? withRadical(radical).flatMap(({ words }) => words).filter(inLevel)
        : allLevelWords.filter(inLevel),
    ];
  }, [level, radical]);

  const kanjiMatches = useMemo(
    () =>
      value
        ? search(kanjiPool, (item) =>
            value.includes(item.kanji)
              ? 0
              : rank(
                  value,
                  reading,
                  [...item.meaning.split(", "), item.meaningMM],
                  `${item.onyomi}\u3001${item.kunyomi}`.split("\u3001"),
                ),
          )
        : kanjiPool,
    [kanjiPool, reading, value],
  );

  const wordMatches = useMemo(
    () =>
      value
        ? search(wordPool, (item) =>
            rank(value, reading, [item.word, ...item.meanings], [item.reading]),
          )
        : wordPool,
    [reading, value, wordPool],
  );

  const limit = (value || level || radical ? LIMIT : 10) + (pages - 1) * LIMIT;
  const kanjiResults = kanjiMatches.slice(0, limit);
  const wordResults = wordMatches.slice(0, limit);

  const more = (
    <button
      type="button"
      onClick={() => setPages(pages + 1)}
      className="mt-3 min-h-12 w-full rounded-full bg-rose-100 px-5 font-black text-rose-800"
    >
      {text("showMore")}
    </button>
  );

  return (
    <section className="mt-5">
      <input
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setPages(1);
        }}
        aria-label={text("searchTitle")}
        autoComplete="off"
        className="w-full rounded-2xl border border-rose-300 bg-white px-4 py-4 text-lg text-stone-950 outline-none transition focus:border-rose-700 focus:ring-4 focus:ring-rose-100"
        placeholder={text("searchHint")}
      />

      <div className="mt-3 flex flex-wrap gap-2">
        {(["", ...wordLevels] as const).map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={level === item}
            onClick={() => {
              setLevel(item);
              setPages(1);
            }}
            className={`min-h-11 rounded-full px-4 text-sm font-black ${
              level === item ? "bg-rose-700 text-white" : "bg-rose-100 text-stone-950"
            }`}
          >
            {item || text("allLevels")}
          </button>
        ))}
        <select
          aria-label={text("radical")}
          value={radical}
          onChange={(event) => {
            setRadical(Number(event.target.value));
            setPages(1);
          }}
          className="min-h-11 min-w-0 max-w-full rounded-full border border-rose-300 bg-white px-4 text-sm font-black text-stone-950"
        >
          <option value={0}>{text("anyRadical")}</option>
          {Object.entries(radicals).map(([number, item]) => (
            <option key={number} value={number}>
              {Object.keys(item.shapes).join(" ")} {Object.values(item.shapes)[0]}
              {language === "ja" ? "" : ` - ${language === "my" ? item.my : item.en}`}
            </option>
          ))}
        </select>
      </div>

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
              <div key={item.kanji} className="flex items-center gap-2">
              <ExploreButton
                item={kanjiItem(item)}
                className={`flex min-w-0 flex-1 text-left items-center gap-3 rounded-lg border p-3 transition ${levelThemes[item.level].panel} ${levelThemes[item.level].hoverBorder}`}
              >
                <span className="shrink-0 text-4xl font-black text-stone-950">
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
              </ExploreButton>
                <BookmarkButton item={kanjiItem(item)} className="shrink-0" />
              </div>
            ))}
          </div>
          {kanjiResults.length < kanjiMatches.length ? more : null}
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
              <div key={item.slug} className="flex items-center gap-2">
              <ExploreButton
                item={wordItem(item)}
                className={`min-w-0 flex-1 text-left rounded-lg border p-3 transition ${levelThemes[item.level].panel} ${levelThemes[item.level].hoverBorder}`}
              >
                <span className="flex items-start justify-between gap-3">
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
                </span>
                <span className="mt-2 block line-clamp-2 text-sm text-stone-600">
                  <Meaning of={item.meanings} />
                </span>
              </ExploreButton>
                <BookmarkButton item={wordItem(item)} className="shrink-0" />
              </div>
            ))}
          </div>
          {wordResults.length < wordMatches.length ? more : null}
        </div>
      </div>
    </section>
  );
}
