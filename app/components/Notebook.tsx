"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { normalize, normalizeReading } from "../data/answers";
import { useBookmarks } from "../data/bookmarks";
import { FOUND, removeCollection, renameCollection, useCollections } from "../data/collections";
import { useToday } from "../data/days";
import { useDifficult } from "../data/difficult";
import { clearExplored, useExplored } from "../data/explore";
import { lessonHref } from "../data/lesson";
import { wordLevels } from "../data/levelWords";
import { mistakeKind } from "../data/mistakeKind";
import { openMistakes, useMistakes, type Mistake } from "../data/mistakes";
import {
  entryOf,
  itemOfQuestion,
  notebookItems,
  wordsOfItems,
  type Entry,
} from "../data/notebook";
import { useNotes } from "../data/notes";
import { useProgress } from "../data/progress";
import { useSkills } from "../data/skills";
import type { UiKey } from "../data/uiText";
import BookmarkButton from "./BookmarkButton";
import ExploreButton from "./ExploreButton";
import ListMenu, { NewList, ownLists } from "./ListMenu";
import Meaning from "./Meaning";
import NoteEditor from "./NoteEditor";
import { usePreferences } from "./PreferencesProvider";
import Speak from "./Speak";
import { useText } from "./Text";

const smartLists = ["saved", "notes", "difficult", "mistakes", FOUND] as const;
const emptyText: Partial<Record<string, UiKey>> = {
  saved: "savedEmpty",
  notes: "listEmpty_notes",
  difficult: "listEmpty_difficult",
  mistakes: "listEmpty_mistakes",
};
const PAGE = 50;
const chip = "min-h-11 rounded-xl px-4 py-2 text-sm font-black leading-6";
const on = "bg-rose-700 text-white";
const off = "bg-rose-100 text-stone-950";
const mainButton =
  "block rounded-full bg-rose-700 px-6 py-4 text-center font-black text-white hover:bg-rose-800";
const lightButton =
  "block rounded-full border border-rose-200 bg-white px-6 py-4 text-center font-black text-stone-950 hover:bg-rose-50";

const nameOf = (entry: Entry) => (entry.word ? entry.word.word : entry.kanji.kanji);
const levelOf = (entry: Entry) => (entry.word ?? entry.kanji).level;
const readingOf = (entry: Entry) =>
  entry.word
    ? entry.word.reading
    : [entry.kanji.onyomi, entry.kanji.kunyomi].filter(Boolean).join("、");
const meaningsOf = (entry: Entry) =>
  entry.word ? entry.word.meanings : [entry.kanji.meaningMM, entry.kanji.meaning];

type Hide = { readings: boolean; meanings: boolean; notes: boolean };

function Covered({ hide, label, children }: { hide: boolean; label: string; children: ReactNode }) {
  const text = useText();
  const [shown, setShown] = useState(false);

  return !hide || shown ? (
    children
  ) : (
    <button
      type="button"
      aria-label={`${label}: ${text("show")}`}
      onClick={() => setShown(true)}
      className="mt-1 block min-h-11 w-full max-w-52 rounded-xl bg-rose-100 px-4 text-left text-sm font-black text-rose-800"
    >
      {label}
    </button>
  );
}

function Mistakes({ list, hide }: { list: [string, Mistake | null][]; hide: boolean }) {
  const text = useText();
  const { language } = usePreferences();

  return (
    <ul className="mt-3 grid gap-2">
      {list.map(([key, mistake]) => (
        <li key={key} className="rounded-2xl bg-amber-50 px-4 py-3 text-sm font-bold leading-7 text-amber-900">
          <span className="font-black">{text(`kind_${mistakeKind(key, mistake?.given ?? "")}`)}</span>
          {mistake ? (
            <>
              {mistake.given && !hide ? (
                <span className="block break-words">{text("yourLast", { answer: mistake.given })}</span>
              ) : null}
              <span className="block">
                {text("timesWrong", { n: mistake.n })} ·{" "}
                {new Date(mistake.at).toLocaleDateString(language, { month: "short", day: "numeric" })}
              </span>
              {mistake.ok ? <span className="block">{text("rightSince", { n: mistake.ok })}</span> : null}
            </>
          ) : (
            <span className="block">{text("oldMistake")}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

function Row({ entry, hide, mistakes }: { entry: Entry; hide: Hide; mistakes: [string, Mistake | null][] }) {
  const text = useText();

  return (
    <li className="rounded-3xl border border-rose-200 bg-white p-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <Link
            href={entry.word ? `/words/${entry.word.slug}` : lessonHref(entry.kanji.level, entry.kanji)}
            lang="ja"
            className={`font-black leading-normal ${entry.word ? "text-3xl" : "text-5xl"}`}
          >
            {nameOf(entry)}
          </Link>{" "}
          <span className="text-sm font-black text-stone-500">{levelOf(entry)}</span>
          <Covered hide={hide.readings} label={text("report_reading")}>
            <p lang="ja" className="font-bold leading-7 text-rose-700">
              {readingOf(entry)}
            </p>
          </Covered>
          <Covered hide={hide.meanings} label={text("report_meaning")}>
            <p className="leading-7 text-stone-700">
              <Meaning of={meaningsOf(entry)} />
            </p>
          </Covered>
        </div>
        <div className="flex shrink-0 flex-col gap-2">
          <BookmarkButton item={entry.item} />
          {entry.word ? <Speak say={entry.word.reading} /> : null}
        </div>
      </div>
      {mistakes.length ? (
        <Mistakes list={mistakes} hide={hide.readings || hide.meanings} />
      ) : null}
      <div className="mt-2 grid gap-1">
        <NoteEditor item={entry.item} cover={hide.notes} />
        <ListMenu item={entry.item} />
      </div>
    </li>
  );
}

// One at a time, the answer after a tap. Looking is not answering: nothing is counted.
function Cards({ entries }: { entries: Entry[] }) {
  const text = useText();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const at = Math.min(index, entries.length - 1);
  const entry = entries[at];

  function go(step: number) {
    setIndex((at + step + entries.length) % entries.length);
    setOpen(false);
  }

  return (
    <section className="mt-4 rounded-3xl border border-rose-200 bg-white p-5 text-center">
      <p className="text-sm font-black text-stone-500">
        {text("cardOf", { n: at + 1, total: entries.length })}
      </p>
      <p lang="ja" className="mt-4 text-6xl font-black leading-tight">
        {nameOf(entry)}
      </p>
      <div className="mt-4 min-h-32">
        {open ? (
          <>
            <p lang="ja" className="text-xl font-bold leading-8 text-rose-700">
              {readingOf(entry)}
            </p>
            <p className="mt-1 leading-7 text-stone-700">
              <Meaning of={meaningsOf(entry)} />
            </p>
            <div className="mt-3">
              <NoteEditor key={entry.item} item={entry.item} />
            </div>
          </>
        ) : (
          <button type="button" onClick={() => setOpen(true)} className={`${mainButton} w-full`}>
            {text("showAnswer")}
          </button>
        )}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => go(-1)} className={lightButton}>
          {text("previous")}
        </button>
        <button type="button" onClick={() => go(1)} className={open ? mainButton : lightButton}>
          {text("next")}
        </button>
      </div>
    </section>
  );
}

function ListSettings({ id, name, onGone }: { id: string; name: string; onGone: () => void }) {
  const text = useText();
  const [draft, setDraft] = useState(name);
  const [asking, setAsking] = useState(false);

  return (
    <details className="mt-3">
      <summary className="min-h-11 cursor-pointer py-2 text-sm font-black leading-7 text-rose-700">
        {text("edit")}
      </summary>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          renameCollection(id, draft);
        }}
        className="flex gap-2"
      >
        <input
          value={draft}
          maxLength={40}
          aria-label={text("listName")}
          onChange={(event) => setDraft(event.target.value)}
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-rose-200 bg-white px-3 text-base"
        />
        <button type="submit" disabled={!draft.trim() || draft.trim() === name} className={`${chip} ${on} shrink-0 disabled:opacity-50`}>
          {text("rename")}
        </button>
      </form>
      {asking ? (
        <div role="alert" className="mt-3 rounded-2xl bg-amber-50 p-4 font-bold leading-7 text-amber-900">
          {text("removeListSure")}
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                removeCollection(id);
                onGone();
              }}
              className={`${chip} ${on}`}
            >
              {text("removeList")}
            </button>
            <button type="button" onClick={() => setAsking(false)} className={`${chip} ${off}`}>
              {text("cancel")}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="min-h-11 text-sm font-black text-rose-700 underline underline-offset-4"
        >
          {text("removeList")}
        </button>
      )}
    </details>
  );
}

export default function Notebook() {
  const text = useText();
  const params = useSearchParams();
  const ready = useToday() !== "";
  const data = {
    bookmarks: useBookmarks(),
    collections: useCollections(),
    difficult: useDifficult(),
    mistakes: useMistakes(),
    notes: useNotes(),
    progress: useProgress(),
    skills: useSkills(),
  };
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"sortNewest" | "sortLevel" | "sortReading">("sortNewest");
  const [kind, setKind] = useState<"all" | "kanji" | "word">("all");
  const [hide, setHide] = useState<Hide>({ readings: false, meanings: false, notes: false });
  const [cards, setCards] = useState(false);
  const [adding, setAdding] = useState(false);
  const [limit, setLimit] = useState(PAGE);

  if (!ready) {
    return <div className="min-h-96" />;
  }

  const own = ownLists(data.collections);
  const wanted = params.get("list") ?? "saved";
  const list =
    smartLists.some((id) => id === wanted) || own.some(([id]) => id === wanted) ? wanted : "saved";
  const collection = own.find(([id]) => id === list)?.[1];
  const items = notebookItems(list, data);
  const wrong = list === "mistakes" ? openMistakes(data.mistakes, data.progress) : [];
  const search = normalize(query);
  const entries = items
    .flatMap((item) => entryOf(item) ?? [])
    .filter(
      (entry) =>
        (kind === "all" || entry.item.startsWith(`${kind}:`)) &&
        (!search ||
          [nameOf(entry), ...meaningsOf(entry), data.notes[entry.item]?.text ?? ""].some((value) =>
            normalize(value).includes(search),
          ) ||
          normalizeReading(readingOf(entry)).includes(normalizeReading(query))),
    );
  if (sort === "sortLevel") {
    entries.sort((left, right) => wordLevels.indexOf(levelOf(left)) - wordLevels.indexOf(levelOf(right)));
  } else if (sort === "sortReading") {
    entries.sort((left, right) => readingOf(left).localeCompare(readingOf(right), "ja"));
  }
  const words = wordsOfItems(items).length;
  const asked = list === "mistakes" ? wrong.filter(([key]) => !key.startsWith("writing:")).length : words;

  function open(id: string) {
    setLimit(PAGE);
    setQuery("");
    window.history.replaceState(null, "", `${window.location.pathname}?list=${id}`);
  }

  const tab = (id: string, name: string, count: number) => (
    <button
      key={id}
      type="button"
      aria-pressed={list === id}
      onClick={() => open(id)}
      className={`${chip} max-w-full break-words ${list === id ? on : "border border-rose-200 bg-white text-stone-950"}`}
    >
      {name} <span className="opacity-80">{count}</span>
    </button>
  );
  const select = "mt-1 min-h-11 w-full rounded-xl border border-rose-200 bg-white px-3 text-base font-bold leading-7 text-stone-950";

  return (
    <>
      <p className="mt-2 leading-7 text-stone-600">{text("notebookIntro")}</p>
      <nav aria-label={text("inLists")} className="mt-4 flex flex-wrap gap-2">
        {smartLists.map((id) => tab(id, text(`list_${id}`), notebookItems(id, data).length))}
        {own.map(([id, { name, items: inside }]) => tab(id, name, inside.length))}
        <button
          type="button"
          aria-expanded={adding}
          onClick={() => setAdding(!adding)}
          className={`${chip} border border-dashed border-rose-300 text-rose-700`}
        >
          + {text("newList")}
        </button>
      </nav>
      {adding ? (
        <div className="mt-3">
          <NewList
            onMade={(id) => {
              setAdding(false);
              open(id);
            }}
          />
        </div>
      ) : null}

      {collection ? (
        <ListSettings key={list} id={list} name={collection.name} onGone={() => open("saved")} />
      ) : null}
      {list === "mistakes" ? (
        <p className="mt-3 leading-7 text-stone-600">{text("mistakesHow")}</p>
      ) : null}

      {!items.length ? (
        <p className="mt-5 rounded-3xl border border-rose-200 bg-white p-5 leading-7 text-stone-700">
          {text(emptyText[list] ?? "listEmpty")}
        </p>
      ) : (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {asked ? (
              <Link href={`/quiz?mode=mixed&source=notebook&kanji=${list}`} className={mainButton}>
                {text("practiseList", { n: asked })}
              </Link>
            ) : null}
            <Link href={`/write?list=${list}`} className={asked ? lightButton : mainButton}>
              {text("writeList")}
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label={text("findInList")}
              placeholder={text("findInList")}
              className="col-span-2 min-h-12 rounded-2xl border border-rose-200 bg-white px-4 text-base text-stone-950"
            />
            <label className="text-sm font-black leading-7 text-stone-600">
              {text("sortBy")}
              <select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)} className={select}>
                {(["sortNewest", "sortLevel", "sortReading"] as const).map((value) => (
                  <option key={value} value={value}>
                    {text(value)}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-black leading-7 text-stone-600">
              {text("kindOf")}
              <select value={kind} onChange={(event) => setKind(event.target.value as typeof kind)} className={select}>
                <option value="all">{text("kindAll")}</option>
                <option value="kanji">{text("nKanji", { n: items.filter((item) => item.startsWith("kanji:")).length })}</option>
                <option value="word">{text("nWords", { n: items.filter((item) => item.startsWith("word:")).length })}</option>
              </select>
            </label>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" aria-pressed={cards} onClick={() => setCards(!cards)} className={`${chip} ${cards ? on : off}`}>
              {text("cards")}
            </button>
            {!cards
              ? (["readings", "meanings", "notes"] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={hide[key]}
                    onClick={() => setHide({ ...hide, [key]: !hide[key] })}
                    className={`${chip} ${hide[key] ? on : off}`}
                  >
                    {text(key === "readings" ? "hideReadings" : key === "meanings" ? "hideMeanings" : "hideNotes")}
                  </button>
                ))
              : null}
          </div>

          {!entries.length ? (
            <p className="mt-5 font-bold leading-7 text-stone-600">{text("noResult")}</p>
          ) : cards ? (
            <Cards key={`${list}-${query}-${kind}-${sort}`} entries={entries} />
          ) : (
            <ul className="mt-4 grid gap-3">
              {entries.slice(0, limit).map((entry) => (
                <Row
                  key={`${entry.item}-${hide.readings}-${hide.meanings}-${hide.notes}`}
                  entry={entry}
                  hide={hide}
                  mistakes={wrong.filter(([key]) => itemOfQuestion(key) === entry.item)}
                />
              ))}
            </ul>
          )}
          {!cards && entries.length > limit ? (
            <button type="button" onClick={() => setLimit(limit + PAGE)} className={`mt-4 w-full ${lightButton}`}>
              {text("showMore")}
            </button>
          ) : null}
        </>
      )}
      <Explored />
    </>
  );
}

// The way back to something seen while looking around.
function Explored() {
  const text = useText();
  const items = Object.keys(useExplored());

  return items.length ? (
    <details className="mt-6 rounded-3xl border border-rose-200 bg-white p-4">
      <summary className="min-h-11 cursor-pointer py-2 font-black leading-7">
        {text("exploredTitle")} ({items.length})
      </summary>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((item) => (
          <ExploreButton
            key={item}
            item={item}
            className="min-h-11 rounded-full bg-rose-50 px-4 text-xl font-black hover:bg-rose-100"
          >
            {item.slice(item.indexOf(":") + 1)}
          </ExploreButton>
        ))}
      </div>
      <button
        type="button"
        onClick={clearExplored}
        className="mt-3 min-h-11 text-sm font-black text-rose-700 underline underline-offset-4"
      >
        {text("clearList")}
      </button>
    </details>
  ) : null;
}

export function SavedLink() {
  const text = useText();
  const count = Object.keys(useBookmarks()).length;

  return (
    <Link
      href="/saved"
      className="mt-4 flex min-h-14 items-center justify-between gap-3 rounded-3xl border border-rose-200 bg-white px-5 py-3 font-black hover:bg-rose-50"
    >
      {text("notebookTitle")}
      <span className="rounded-lg bg-rose-100 px-3 py-1 text-rose-800">{count}</span>
    </Link>
  );
}
