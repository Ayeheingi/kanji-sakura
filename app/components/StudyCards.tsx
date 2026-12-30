"use client";

import Link from "next/link";
import { addDays, countDone, countReviews, countStreak, newWords, useDays, useToday } from "../data/days";
import { formatDay } from "../data/dates";
import { daysUntil, everyDay, newToday, usePlan } from "../data/plan";
import { allLevelWords } from "../data/levelWords";
import { dueWords, useReviews } from "../data/reviews";
import Icon from "./Icon";
import { usePreferences } from "./PreferencesProvider";
import SakuraFlower from "./SakuraFlower";
import { useText } from "./Text";

const card = "rounded-3xl border border-rose-200 bg-white p-5";
const mainButton =
  "inline-flex items-center gap-2 rounded-full bg-rose-700 px-5 py-3 text-sm font-black text-white transition hover:bg-rose-800";

export function TodayCard({ onPlanPage = false }: { onPlanPage?: boolean }) {
  const text = useText();
  const plan = usePlan();
  const days = useDays();
  const today = useToday();

  if (!plan) {
    return (
      <section className={`${card} flex items-center gap-4`}>
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-800">
          <Icon name="plan" className="h-8 w-8" />
        </span>
        <div className="min-w-0">
          <p className="font-black text-stone-950">{text("setGoalText")}</p>
          <Link href="/plan" className={`mt-3 ${mainButton}`}>
            {text("setGoal")}
          </Link>
        </div>
      </section>
    );
  }

  const done = newToday(plan, days, today);
  const reviewed = countReviews(days, today);
  const studied = newWords(days, today, allLevelWords).length > 0;
  const reached = done >= plan.perDay;
  const resting =
    today !== "" &&
    done === 0 &&
    !plan.weekdays.includes(new Date(`${today}T12:00`).getDay());

  return (
    <section className={card}>
      <div className="flex items-center gap-4">
        <SakuraFlower
          face
          petals={Math.min(5, Math.floor((done / plan.perDay) * 5))}
          className="h-24 w-24 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-black text-stone-950">{text("today")}</h2>
          <p className="mt-1 font-bold leading-7 text-stone-700">
            {resting
              ? text("restDay")
              : text("todayGoal", { n: done, total: plan.perDay })}
          </p>
          <progress
            aria-label={text("todayGoal", { n: done, total: plan.perDay })}
            value={Math.min(done, plan.perDay)}
            max={plan.perDay}
            className="sakura-progress mt-2 block h-3 w-full"
          />
        </div>
      </div>
      {reviewed > 0 ? (
        <p className="mt-3 font-bold leading-7 text-stone-700">
          {text("reviewsToday", { n: reviewed })}
        </p>
      ) : null}
      {reached ? (
        <p className="mt-3 font-black text-rose-700">{text("goalReached")}</p>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href={`/study?level=${plan.level}`}
          className={mainButton}
        >
          <Icon name="learn" className="h-5 w-5" />
          {text("startLesson")}
        </Link>
        <Link
          href={studied ? "/today" : `/quiz?mode=word-reading&level=${plan.level}&source=today`}
          className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-5 py-3 text-sm font-black text-stone-950 hover:bg-rose-50"
        >
          <Icon name={studied ? "words" : "quiz"} className="h-5 w-5" />
          {text(studied ? "summaryTitle" : "quizToday")}
        </Link>
        {!onPlanPage ? (
          <Link
            href="/plan"
            className="rounded-full border border-rose-200 bg-white px-5 py-3 text-sm font-black text-stone-950 hover:bg-rose-50"
          >
            {text("openPlan")}
          </Link>
        ) : null}
      </div>
    </section>
  );
}

export function DueCard() {
  const text = useText();
  const count = dueWords(useReviews(), useToday()).length;

  return count > 0 ? (
    <section className={`${card} flex items-center gap-4`}>
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-800">
        <Icon name="guide" className="h-8 w-8" />
      </span>
      <div className="min-w-0">
        <p className="font-black text-stone-950">{text("dueTitle", { n: count })}</p>
        <p className="mt-1 text-sm leading-6 text-stone-600">
          {text(count > 20 ? "dueCalm" : "dueText")}
        </p>
        <Link href="/quiz?mode=mixed&source=due" className={`mt-3 ${mainButton}`}>
          {text("reviewNow")}
        </Link>
      </div>
    </section>
  ) : null;
}

export function ExamCard() {
  const text = useText();
  const { language } = usePreferences();
  const plan = usePlan();
  const today = useToday();
  const left = plan?.exam && today ? daysUntil(today, plan.exam) : -1;

  return plan && left >= 0 ? (
    <section className={`${card} flex items-center gap-4`}>
      <span className="flex h-16 min-w-16 shrink-0 items-center justify-center rounded-2xl bg-rose-700 px-3 text-2xl font-black text-white">
        {left}
      </span>
      <div>
        <p className="font-black leading-7 text-stone-950">
          {left === 0 ? text("examToday") : text("examIn", { n: left })}
        </p>
        <p className="mt-1 text-sm font-bold text-stone-600">
          {formatDay(plan.exam, language, "date")}
        </p>
      </div>
    </section>
  ) : null;
}

// Five study days open one flower; finished flowers stay in the garden.
export function StreakCard() {
  const text = useText();
  const { language } = usePreferences();
  const days = useDays();
  const today = useToday();
  const plan = usePlan();
  const streak = countStreak(days, today, plan?.weekdays ?? everyDay);
  const finished = Math.floor(streak / 5);
  const petals = streak > 0 && streak % 5 === 0 ? 5 : streak % 5;
  const week = today
    ? [6, 5, 4, 3, 2, 1, 0].map((back) => addDays(today, -back))
    : [];

  return (
    <section className={card}>
      <div className="flex items-center gap-4">
        <SakuraFlower face petals={petals} className="h-24 w-24 shrink-0" />
        <div>
          <p className="text-lg font-black leading-8 text-stone-950">
            {streak ? text("streakDays", { n: streak }) : text("streakStart")}
          </p>
          <p className="mt-1 text-sm leading-6 text-stone-600">{text("streakNext")}</p>
        </div>
      </div>
      {finished > 0 ? (
        <div
          role="img"
          aria-label={text("flowers", { n: finished })}
          className="mt-3 flex flex-wrap items-center gap-1"
        >
          {Array.from({ length: Math.min(finished, 20) }, (_, index) => (
            <SakuraFlower key={index} className="h-7 w-7" />
          ))}
        </div>
      ) : null}
      <h2 className="mt-4 text-sm font-black text-stone-500">{text("thisWeek")}</h2>
      <ol className="mt-2 grid min-h-16 grid-cols-7 gap-1 text-center">
        {week.map((day) => {
          const count = countDone(days, day);
          return (
            <li
              key={day}
              aria-label={`${formatDay(day, language, "dayAndDate")}: ${text("rightAnswers", { n: count })}`}
            >
              <span aria-hidden="true" className="block text-xs font-bold text-stone-500">
                {formatDay(day, language, "narrowWeekday")}
              </span>
              <SakuraFlower petals={count ? 5 : 0} className="mx-auto mt-1 h-8 w-8" />
              <span aria-hidden="true" className="block text-xs font-black text-stone-600">
                {count || ""}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
