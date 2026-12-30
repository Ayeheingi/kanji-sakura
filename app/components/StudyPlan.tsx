"use client";

import Link from "next/link";
import { useState } from "react";
import { chapterTitles } from "../data/chapterTitles";
import { addDays, parseDay, useDays, useToday } from "../data/days";
import { formatDay } from "../data/dates";
import { jlptLevels } from "../data/kanjiData";
import {
  everyDay,
  makeSchedule,
  MOST_PER_DAY,
  newToday,
  nextExams,
  perDayChoices,
  realPace,
  savePlan,
  usePlan,
  weekTargets,
  withTargets,
  wordsPerDayFor,
  type Plan,
} from "../data/plan";
import { useProgress } from "../data/progress";
import Meaning from "./Meaning";
import LearnedButton from "./LearnedButton";
import { usePreferences } from "./PreferencesProvider";
import { DueCard, ExamCard, TodayCard } from "./StudyCards";
import { useText } from "./Text";

const panel = "rounded-3xl border border-rose-200 bg-white p-5";

function choiceClass(selected: boolean) {
  return `min-h-11 rounded-xl px-4 py-2 font-black transition ${
    selected
      ? "bg-rose-700 text-white"
      : "bg-rose-50 text-stone-950 hover:bg-rose-100"
  }`;
}

function PlanForm({
  start,
  today,
  onDone,
}: {
  start: Plan;
  today: string;
  onDone: () => void;
}) {
  const text = useText();
  const { language } = usePreferences();
  const [draft, setDraft] = useState(start);
  const [targets, setTargets] = useState(() => weekTargets(start));
  const most = Math.max(...targets);
  const [eachDay, setEachDay] = useState(
    () => new Set(targets.filter(Boolean)).size > 1 || !perDayChoices.includes(most),
  );
  const setDay = (day: number, count: number) => {
    const next = Math.min(MOST_PER_DAY, Math.max(0, Math.trunc(count) || 0));
    setTargets(targets.map((old, at) => (at === day ? next : old)));
  };
  const exams = Array.from(
    new Set([...nextExams(today), ...(draft.exam >= today ? [draft.exam] : [])]),
  ).sort();
  // Any Sunday works for reading the names of the days.
  const sunday = addDays(today, -parseDay(today).getDay());

  return (
    <form
      className={`${panel} mt-6 grid gap-6`}
      onSubmit={(event) => {
        event.preventDefault();
        savePlan(withTargets(draft, targets));
        onDone();
      }}
    >
      <fieldset>
        <legend className="font-black">{text("goalLevel")}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {jlptLevels.map((level) => (
            <button
              key={level}
              type="button"
              aria-pressed={draft.level === level}
              onClick={() => setDraft({ ...draft, level })}
              className={choiceClass(draft.level === level)}
            >
              {level}
            </button>
          ))}
        </div>
      </fieldset>

      {!eachDay ? (
        <>
          <fieldset>
            <legend className="font-black">{text("perDay")}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {perDayChoices.map((perDay) => (
                <button
                  key={perDay}
                  type="button"
                  aria-pressed={most === perDay}
                  onClick={() => setTargets(targets.map((count) => (count ? perDay : 0)))}
                  className={choiceClass(most === perDay)}
                >
                  {perDay}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-black">{text("studyDays")}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {everyDay.map((day) => {
                const selected = targets[day] > 0;
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={selected}
                    disabled={selected && targets.filter(Boolean).length === 1}
                    onClick={() =>
                      setTargets(targets.map((count, at) => (at === day ? (selected ? 0 : most) : count)))
                    }
                    className={choiceClass(selected)}
                  >
                    {formatDay(addDays(sunday, day), language, "weekday")}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </>
      ) : (
        <fieldset>
          <legend className="font-black">{text("perDay")}</legend>
          <p className="mt-1 text-sm leading-7 text-stone-600">{text("eachDayHelp")}</p>
          <div className="mt-2 grid gap-2">
            {everyDay.map((day) => {
              const name = formatDay(addDays(sunday, day), language, "weekday");
              return (
                <div key={day} className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 font-bold leading-7">{name}</span>
                  {([-5, 5] as const).map((step) => (
                    <button
                      key={step}
                      type="button"
                      aria-label={`${name} ${step > 0 ? "+5" : "−5"}`}
                      disabled={step < 0 ? targets[day] === 0 : targets[day] >= MOST_PER_DAY}
                      onClick={() => setDay(day, targets[day] + step)}
                      className={`${choiceClass(false)} min-w-11 disabled:opacity-40 ${step > 0 ? "order-3" : ""}`}
                    >
                      {step > 0 ? "+" : "−"}
                    </button>
                  ))}
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={MOST_PER_DAY}
                    aria-label={name}
                    value={targets[day]}
                    onChange={(event) => setDay(day, Number(event.target.value))}
                    className="order-2 min-h-11 w-20 rounded-xl border border-rose-200 bg-white px-3 text-center text-base font-black"
                  />
                </div>
              );
            })}
          </div>
        </fieldset>
      )}
      <button
        type="button"
        onClick={() => {
          if (eachDay) {
            const same = [...perDayChoices].reverse().find((count) => count <= most) ?? perDayChoices[0];
            setTargets(targets.map((count) => (count ? same : 0)));
          }
          setEachDay(!eachDay);
        }}
        className="min-h-11 justify-self-start text-sm font-black text-rose-700 underline underline-offset-4"
      >
        {text(eachDay ? "sameEveryDay" : "eachDay")}
      </button>

      <fieldset>
        <legend className="font-black">{text("exam")}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {["", ...exams].map((exam) => (
            <button
              key={exam}
              type="button"
              aria-pressed={draft.exam === exam}
              onClick={() => setDraft({ ...draft, exam })}
              className={choiceClass(draft.exam === exam)}
            >
              {exam
                ? formatDay(exam, language, "date")
                : text("noExam")}
            </button>
          ))}
        </div>
        <label className="mt-3 flex flex-wrap items-center gap-3 text-sm font-black leading-7 text-stone-600">
          {text("ownDate")}
          <input
            type="date"
            min={addDays(today, 1)}
            value={draft.exam && !nextExams(today).includes(draft.exam) ? draft.exam : ""}
            onChange={(event) => setDraft({ ...draft, exam: event.target.value })}
            className="min-h-11 rounded-xl border border-rose-200 bg-white px-3 text-base font-bold text-stone-950"
          />
        </label>
        {draft.exam && !nextExams(today).includes(draft.exam) ? (
          <p className="mt-1 text-sm leading-7 text-stone-700">{text("ownDateNote")}</p>
        ) : null}
        <p className="mt-2 text-sm leading-6 text-stone-600">
          {text("examNote")}{" "}
          <a href="https://www.jlpt.jp/" className="font-bold text-rose-700 underline">
            jlpt.jp
          </a>
        </p>
      </fieldset>

      <button
        type="submit"
        disabled={!most}
        className="rounded-full bg-rose-700 px-6 py-4 font-black text-white hover:bg-rose-800 disabled:opacity-50"
      >
        {text("savePlan")}
      </button>
    </form>
  );
}

function PlanView({ plan, today }: { plan: Plan; today: string }) {
  const text = useText();
  const { language } = usePreferences();
  const progress = useProgress();
  const studyDays = useDays();
  const done = newToday(plan, studyDays, today);
  const pace = realPace(plan.level, studyDays, today);
  const { days, lastDay, left } = makeSchedule(plan, progress, today, done, 7);
  const todayWords = days[0]?.day === today ? days[0].words : [];
  const coming = days.filter((item) => item.day !== today);

  return (
    <div className="mt-6 grid grid-cols-1 gap-4">
      <TodayCard onPlanPage />
      <DueCard />
      <ExamCard />

      {todayWords.length ? (
        <section className={panel}>
          <h2 className="text-xl font-black">{text("todayWords")}</h2>
          <p className="mt-1 text-sm leading-6 text-stone-600">{text("readThenQuiz")}</p>
          <ul className="mt-3 divide-y divide-rose-100">
            {todayWords.map((word) => (
              <li key={word.slug} className="flex items-center gap-3 py-2">
                <Link href={`/words/${word.slug}`} className="min-w-0 flex-1">
                  <span className="text-xl font-black">{word.word}</span>{" "}
                  <span className="font-bold text-rose-700">{word.reading}</span>
                  <span className="block text-sm leading-6 text-stone-600">
                    <Meaning of={word.meanings} />
                  </span>
                </Link>
                <LearnedButton word={word} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className={panel}>
        <h2 className="text-xl font-black">{text("schedule")}</h2>
        {left === 0 ? (
          <p className="mt-2 font-black text-rose-700">
            {text("levelDone", { level: plan.level })}
          </p>
        ) : (
          <>
            <ol className="mt-3 divide-y divide-rose-100">
              {coming.map(({ day, words }) => (
                <li key={day} className="flex items-center gap-4 py-3">
                  <span className="w-20 shrink-0 text-sm font-black text-rose-700">
                    {formatDay(day, language, "dayAndDate")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-black">
                      {Array.from(new Set(words.map((word) => word.chapter ?? 1)))
                        .map(
                          (chapter) =>
                            chapterTitles[plan.level]?.[chapter - 1]?.[language],
                        )
                        .join(" / ")}
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-stone-600">
                      {words.map((word) => word.word).join("、")}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-lg bg-rose-100 px-2 py-1 text-sm font-black text-rose-800">
                    {words.length}
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-3 font-bold leading-7 text-stone-700">
              {text("finishDate", {
                level: plan.level,
                date: formatDay(lastDay, language, "date"),
              })}
            </p>
            {pace && pace > 0 ? (
              <p className="mt-2 leading-7 text-stone-700">
                {text("realPace", {
                  n: Math.max(1, Math.round(pace)),
                  date: formatDay(addDays(today, Math.ceil(left / pace)), language, "date"),
                })}
              </p>
            ) : null}
            <p className="mt-2 text-sm leading-7 text-stone-600">
              {text("noCatchUp")} {text("paceNote")}
            </p>
            {plan.exam > today && lastDay >= plan.exam ? (
              <p className="mt-2 font-bold leading-7 text-rose-700">
                {text("examPace", {
                  level: plan.level,
                  n: wordsPerDayFor(plan, left, today),
                })}
              </p>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}

export default function StudyPlan() {
  const text = useText();
  const plan = usePlan();
  const today = useToday();
  const [editing, setEditing] = useState(false);

  // The dates are only known in the browser.
  if (!today) {
    return <div className="min-h-96" />;
  }

  if (!plan || editing) {
    return (
      <PlanForm
        start={plan ?? { level: "N5", perDay: 10, weekdays: everyDay, exam: "" }}
        today={today}
        onDone={() => setEditing(false)}
      />
    );
  }

  return (
    <>
      <PlanView plan={plan} today={today} />
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="mt-4 w-full rounded-full border border-rose-200 bg-white px-6 py-4 font-black text-stone-950 hover:bg-rose-50"
      >
        {text("changePlan")}
      </button>
    </>
  );
}
