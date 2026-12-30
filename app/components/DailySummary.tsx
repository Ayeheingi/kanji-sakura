"use client";

import Link from "next/link";
import { useDays, useToday } from "../data/days";
import { lessonHref } from "../data/lesson";
import { useCurrentLevel } from "../data/level";
import {
  changeSummary,
  markItem,
  studiedToday,
  summaryRows,
  useSummary,
  type SummaryRow,
} from "../data/summary";
import BookmarkButton from "./BookmarkButton";
import Meaning from "./Meaning";
import Speak from "./Speak";
import { useText } from "./Text";

const chip = "min-h-11 rounded-xl px-4 py-2 text-sm font-black";
const mainButton =
  "block w-full rounded-full bg-rose-700 px-6 py-4 text-center font-black text-white hover:bg-rose-800";
const lightButton =
  "block w-full rounded-full border border-rose-200 bg-white px-6 py-4 text-center font-black text-stone-950 hover:bg-rose-50";

export default function DailySummary() {
  const text = useText();
  const today = useToday();
  const days = useDays();
  const level = useCurrentLevel() || "N5";
  const summary = useSummary(today);

  if (!today) {
    return <div className="min-h-96" />;
  }

  const studied = studiedToday(days, today);
  const all = summaryRows(studied, summary.view);
  const hard = all.filter(({ item }) => summary.marks[item] === "hard");
  const good = all.filter(({ item }) => summary.marks[item] === "good");
  // Rows stay while the learner works through the difficult ones.
  const rows = summary.onlyHard && hard.length ? hard : all;
  const done = good.length + hard.length === all.length;

  if (!studied.words.length) {
    return (
      <section className="mt-5 rounded-3xl border border-rose-200 bg-white p-5">
        <p className="leading-7 text-stone-700">{text("summaryEmpty")}</p>
        <Link href={`/study?level=${level}`} className={`mt-4 ${mainButton}`}>
          {text("startLesson")}
        </Link>
      </section>
    );
  }

  const shownKeys = rows.flatMap(({ item }) => [`reading:${item}`, `meaning:${item}`]);

  function covered(kind: "reading" | "meaning", row: SummaryRow) {
    const hidden = kind === "reading" ? summary.hideReadings : summary.hideMeanings;
    const key = `${kind}:${row.item}`;
    const show = !hidden || summary.shown.includes(key);
    const className =
      kind === "reading" ? "font-bold leading-7 text-rose-700" : "leading-7 text-stone-700";

    return show ? (
      <p lang={kind === "reading" ? "ja" : undefined} className={className}>
        {kind === "reading" ? row.reading || text("none") : <Meaning of={row.meanings} />}
      </p>
    ) : (
      <button
        type="button"
        aria-label={`${row.item.slice(row.item.indexOf(":") + 1)}: ${text("show")} (${text(
          kind === "reading" ? "report_reading" : "report_meaning",
        )})`}
        onClick={() => changeSummary(today, { shown: [...summary.shown, key] })}
        className="mt-1 block min-h-11 w-full max-w-52 rounded-xl bg-rose-100 px-4 text-left text-sm font-black text-rose-800"
      >
        {text(kind === "reading" ? "report_reading" : "report_meaning")}
      </button>
    );
  }

  return (
    <>
      <p className="mt-2 leading-7 text-stone-600">{text("summaryIntro")}</p>

      <div className="mt-4 grid grid-cols-2 gap-1 rounded-2xl bg-rose-100 p-1">
        {(["words", "kanji"] as const).map((view) => (
          <button
            key={view}
            type="button"
            aria-pressed={summary.view === view}
            onClick={() => changeSummary(today, { view, onlyHard: false })}
            className={`min-h-11 rounded-xl px-2 py-1 text-sm font-black ${
              summary.view === view ? "bg-white text-rose-800" : "text-stone-700"
            }`}
          >
            {view === "words"
              ? text("nWords", { n: studied.words.length })
              : text("nKanji", { n: studied.kanji.length })}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {(["hideReadings", "hideMeanings"] as const).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={summary[key]}
            onClick={() => changeSummary(today, { [key]: !summary[key], shown: [] })}
            className={`${chip} ${summary[key] ? "bg-rose-700 text-white" : "bg-rose-100 text-stone-950"}`}
          >
            {text(key)}
          </button>
        ))}
        {summary.hideReadings || summary.hideMeanings ? (
          <>
            <button
              type="button"
              onClick={() =>
                changeSummary(today, { shown: [...new Set([...summary.shown, ...shownKeys])] })
              }
              className={`${chip} border border-rose-200 bg-white`}
            >
              {text("showAll")}
            </button>
            <button
              type="button"
              onClick={() => changeSummary(today, { shown: [] })}
              className={`${chip} border border-rose-200 bg-white`}
            >
              {text("hideAll")}
            </button>
          </>
        ) : null}
        {hard.length ? (
          <button
            type="button"
            aria-pressed={summary.onlyHard}
            onClick={() => changeSummary(today, { onlyHard: !summary.onlyHard, shown: [] })}
            className={`${chip} ${summary.onlyHard ? "bg-rose-700 text-white" : "border border-rose-200 bg-white"}`}
          >
            {text("onlyHard", { n: hard.length })}
          </button>
        ) : null}
      </div>

      <ul className="mt-4 grid gap-3">
        {rows.map((row) => {
          const mark = summary.marks[row.item];
          return (
            <li key={row.item} className="rounded-3xl border border-rose-200 bg-white p-4">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <Link
                    href={row.word ? `/words/${row.word.slug}` : lessonHref(row.kanji.level, row.kanji)}
                    lang="ja"
                    className="text-3xl font-black leading-normal"
                  >
                    {row.word ? row.word.word : row.kanji.kanji}
                  </Link>
                  {covered("reading", row)}
                  {covered("meaning", row)}
                </div>
                <BookmarkButton item={row.item} className="shrink-0" />
                {row.word ? <Speak say={row.reading} className="shrink-0" /> : null}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {(["good", "hard"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={mark === value}
                    onClick={() => markItem(today, row.item, value)}
                    className={`${chip} ${
                      mark !== value
                        ? "bg-stone-50 text-stone-700"
                        : value === "good"
                          ? "bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500"
                          : "bg-amber-50 text-amber-900 ring-2 ring-amber-500"
                    }`}
                  >
                    {mark === value ? "✓ " : ""}
                    {text(value === "good" ? "markGood" : "markHard")}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>

      <section className="mt-6 grid gap-3">
        {good.length + hard.length ? (
          <p role="status" className="text-center font-black leading-7 text-rose-700">
            {text("summaryDone", { n: good.length, total: hard.length })}
          </p>
        ) : null}
        {done && hard.length && !summary.onlyHard ? (
          <button
            type="button"
            onClick={() => {
              changeSummary(today, { onlyHard: true, shown: [] });
              window.scrollTo({ top: 0, behavior: "instant" });
            }}
            className={mainButton}
          >
            {text("reviewHard")}
          </button>
        ) : null}
        <Link
          href={`/quiz?mode=mixed&level=${level}&source=today`}
          className={done && hard.length && !summary.onlyHard ? lightButton : mainButton}
        >
          {text("startExercises")}
        </Link>
        <Link href="/write?today=1" className={lightButton}>
          {text("writeTitle")}
        </Link>
        {good.length + hard.length ? (
          <button
            type="button"
            onClick={() => {
              changeSummary(today, { marks: {}, shown: [], onlyHard: false });
              window.scrollTo({ top: 0, behavior: "instant" });
            }}
            className="min-h-11 text-sm font-bold text-stone-600 underline underline-offset-4"
          >
            {text("repeatSummary")}
          </button>
        ) : null}
      </section>
    </>
  );
}
