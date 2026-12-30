"use client";

import Link from "next/link";
import { achievements, countAllReviews } from "../data/achievements";
import { useTests } from "../data/chapterTests";
import { chapterTitles } from "../data/chapterTitles";
import { formatDay } from "../data/dates";
import { addDays, countReviews, newWords, useDays, useToday } from "../data/days";
import { kanjiList } from "../data/kanjiList";
import { isKanjiStudied, kanjiOf } from "../data/lesson";
import { useCurrentLevel } from "../data/level";
import { allLevelWords } from "../data/levelWords";
import { useMistakes } from "../data/mistakes";
import { countLearned, useProgress } from "../data/progress";
import { useReviews } from "../data/reviews";
import { skillNames, skillState, useSkills, type SkillState } from "../data/skills";
import { countMastered, countRemembered } from "../data/wordState";
import { usePreferences } from "./PreferencesProvider";
import SakuraFlower from "./SakuraFlower";
import { useText } from "./Text";

const card = "rounded-3xl border border-rose-200 bg-white p-5";

// One measure in each chart, so no colour has to be told apart. The highest
// day carries its number; every day says its own to a pointer or a reader.
function DayBars({ title, values }: { title: string; values: { day: string; count: number }[] }) {
  const { language } = usePreferences();
  const most = Math.max(...values.map(({ count }) => count));
  const total = values.reduce((sum, { count }) => sum + count, 0);
  const label = values.findLastIndex(({ count }) => count > 0 && count === most);

  return (
    <figure>
      <figcaption className="flex justify-between gap-3 font-black leading-7 text-stone-950">
        {title} <span>{total}</span>
      </figcaption>
      <ol className="mt-1 flex h-28 items-end gap-0.5 border-b border-stone-300">
        {values.map(({ day, count }, index) => {
          const name = `${formatDay(day, language, "dayAndDate")}: ${count}`;
          return (
            <li key={day} aria-label={name} tabIndex={0} className="group relative flex h-full flex-1 flex-col justify-end">
              {index === label ? (
                <span aria-hidden="true" className="text-center text-xs font-black text-stone-700">
                  {count}
                </span>
              ) : null}
              <span
                aria-hidden="true"
                style={{ height: most ? `${(count / most) * 78}%` : 0 }}
                className="mx-auto block w-full max-w-6 rounded-t bg-rose-700"
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-full z-10 hidden whitespace-nowrap rounded-lg bg-stone-950 px-2 py-1 text-xs font-bold leading-6 text-stone-50 group-hover:block group-focus:block ${
                  index < values.length / 2 ? "left-0" : "right-0"
                }`}
              >
                {name}
              </span>
            </li>
          );
        })}
      </ol>
      <div aria-hidden="true" className="flex justify-between text-xs font-bold leading-6 text-stone-600">
        <span>{formatDay(values[0].day, language, "dayAndDate")}</span>
        <span>{formatDay(values[values.length - 1].day, language, "dayAndDate")}</span>
      </div>
    </figure>
  );
}

export default function Stats() {
  const text = useText();
  const { language } = usePreferences();
  const today = useToday();
  const days = useDays();
  const progress = useProgress();
  const reviews = useReviews();
  const skills = useSkills();
  const level = useCurrentLevel() || "N5";

  if (!today) {
    return <div className="min-h-96" />;
  }

  const lately = Array.from({ length: 14 }, (_, index) => addDays(today, index - 13));
  const all = Object.values(skills);
  const numbers = [
    ["stat_words", countLearned(progress, allLevelWords)],
    ["stat_kanji", kanjiList.filter((item) => isKanjiStudied(progress, item)).length],
    ["stat_reviews", countAllReviews(days)],
    ["stat_recalls", all.reduce((sum, item) => sum + skillNames.reduce((part, name) => part + (item[name]?.[0] ?? 0), 0), 0)],
    ["stat_remembered", countRemembered(progress, reviews, allLevelWords)],
    ["stat_mastered", countMastered(progress, reviews, skills, allLevelWords)],
  ] as const;

  return (
    <>
      <p className="mt-2 leading-7 text-stone-600">{text("statsIntro")}</p>
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {numbers.map(([key, count]) => (
          <div key={key} className="flex flex-col-reverse justify-end rounded-3xl border border-rose-200 bg-white p-4">
            <dt className="text-sm font-bold leading-7 text-stone-600">{text(key)}</dt>
            <dd className="text-3xl font-black leading-tight text-stone-950">{count.toLocaleString("en-US")}</dd>
          </div>
        ))}
      </dl>

      <section className={`mt-4 ${card}`}>
        <h2 className="text-xl font-black leading-8">{text("last14")}</h2>
        <div className="mt-3 grid gap-6 sm:grid-cols-2">
          <DayBars
            title={text("newWordsDay")}
            values={lately.map((day) => ({ day, count: newWords(days, day, allLevelWords).length }))}
          />
          <DayBars
            title={text("reviewsDay")}
            values={lately.map((day) => ({ day, count: countReviews(days, day) }))}
          />
        </div>
      </section>

      <section className={`mt-4 ${card}`}>
        <h2 className="text-xl font-black leading-8">{text("bySkill")}</h2>
        <dl className="mt-2 divide-y divide-rose-100">
          {skillNames.map((name) => {
            const count = (state: SkillState) => all.filter((item) => skillState(item, name) === state).length;
            const counts = { strong: count("strong"), growing: count("growing"), weak: count("weak") };
            return (
              <div key={name} className="py-2 sm:flex sm:justify-between sm:gap-4">
                <dt className="font-black leading-7">{text(`skill_${name}`)}</dt>
                <dd className="leading-7 text-stone-700">
                  {counts.strong + counts.growing + counts.weak ? text("skillCounts", counts) : text("notAsked")}
                </dd>
              </div>
            );
          })}
        </dl>
      </section>

      <section className={`mt-4 ${card}`}>
        <h2 className="text-xl font-black leading-8">{text("chaptersOf", { level })}</h2>
        <ul className="mt-2 grid gap-1 sm:grid-cols-2 sm:gap-x-6">
          {(chapterTitles[level] ?? []).map((title, index) => {
            const kanji = kanjiOf(level, index + 1);
            const studied = kanji.filter((item) => isKanjiStudied(progress, item)).length;
            return (
              <li key={index}>
                <Link href={`/chapter?level=${level}&chapter=${index + 1}`} className="block py-2">
                  <span className="flex justify-between gap-3 text-sm font-bold leading-7">
                    <span className="min-w-0">{index + 1}. {title[language]}</span>
                    <span className="shrink-0">{studied} / {kanji.length}</span>
                  </span>
                  <progress
                    aria-hidden="true"
                    value={studied}
                    max={kanji.length}
                    className="sakura-progress block h-2 w-full"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

export function Flowers() {
  const text = useText();
  const data = {
    days: useDays(),
    progress: useProgress(),
    reviews: useReviews(),
    tests: useTests(),
    mistakes: useMistakes(),
  };

  return (
    <section className={`mt-4 ${card}`}>
      <h2 className="text-xl font-black leading-8">{text("flowersTitle")}</h2>
      <p className="mt-1 text-sm leading-7 text-stone-600">{text("flowersIntro")}</p>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {achievements(data).map(({ name, count, petals, next }) => (
          <li key={name} className="rounded-2xl bg-rose-50 p-3 text-center">
            <SakuraFlower petals={petals} className="mx-auto h-14 w-14" />
            <span className="sr-only">{text("petalsOpen", { n: petals })}</span>
            <p className="mt-1 text-sm font-black leading-7">{text(`flower_${name}`)}</p>
            <p className="text-xs font-bold leading-6 text-stone-600">
              {next ? text("flowerNext", { n: count, total: next }) : text("flowerFull", { n: count })}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function StatsLink() {
  const text = useText();

  return (
    <Link
      href="/stats"
      className="mt-4 flex min-h-14 items-center rounded-3xl border border-rose-200 bg-white px-5 py-3 font-black leading-7 hover:bg-rose-50"
    >
      {text("statsTitle")}
    </Link>
  );
}
