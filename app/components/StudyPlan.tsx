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
  newToday,
  nextExams,
  perDayChoices,
  savePlan,
  usePlan,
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
        savePlan(draft);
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

      <fieldset>
        <legend className="font-black">{text("perDay")}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {perDayChoices.map((perDay) => (
            <button
              key={perDay}
              type="button"
              aria-pressed={draft.perDay === perDay}
              onClick={() => setDraft({ ...draft, perDay })}
              className={choiceClass(draft.perDay === perDay)}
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
            const selected = draft.weekdays.includes(day);
            return (
              <button
                key={day}
                type="button"
                aria-pressed={selected}
                disabled={selected && draft.weekdays.length === 1}
                onClick={() =>
                  setDraft({
                    ...draft,
                    weekdays: selected
                      ? draft.weekdays.filter((item) => item !== day)
                      : [...draft.weekdays, day],
                  })
                }
                className={choiceClass(selected)}
              >
                {formatDay(addDays(sunday, day), language, "weekday")}
              </button>
            );
          })}
        </div>
      </fieldset>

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
        <p className="mt-2 text-sm leading-6 text-stone-600">
          {text("examNote")}{" "}
          <a href="https://www.jlpt.jp/" className="font-bold text-rose-700 underline">
            jlpt.jp
          </a>
        </p>
      </fieldset>

      <button
        type="submit"
        className="rounded-full bg-rose-700 px-6 py-4 font-black text-white hover:bg-rose-800"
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
  const done = newToday(plan, useDays(), today);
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
