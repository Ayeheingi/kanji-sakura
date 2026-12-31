"use client";

import Link from "next/link";
import { chapterTitles } from "../data/chapterTitles";
import { useTests } from "../data/chapterTests";
import { useDays, useToday } from "../data/days";
import { explore, useExplored } from "../data/explore";
import { isKanjiStudied, kanjiOf, lessonStart, usePlaces } from "../data/lesson";
import type { WordLevel } from "../data/levelWords";
import { useMistakes } from "../data/mistakes";
import { usePlan } from "../data/plan";
import { usePractice } from "../data/practice";
import { useProgress } from "../data/progress";
import { useReviews } from "../data/reviews";
import {
  isDone,
  saveSessionKind,
  sessionKinds,
  sessionSteps,
  useSessionKind,
  type Step,
} from "../data/session";
import { useSkills } from "../data/skills";
import { useSummary } from "../data/summary";
import { usePreferences } from "./PreferencesProvider";
import SakuraFlower from "./SakuraFlower";
import { useText } from "./Text";

const mainButton =
  "mt-4 block w-full rounded-full bg-rose-700 px-6 py-4 text-center font-black leading-7 text-white hover:bg-rose-800";

// The home page of a returning learner answers one question: what comes next?
export default function NextStep({ level: current }: { level: WordLevel }) {
  const text = useText();
  const { language } = usePreferences();
  const today = useToday();
  const kind = useSessionKind();
  const plan = usePlan();
  const progress = useProgress();
  const places = usePlaces();
  const data = {
    plan,
    level: current,
    progress,
    days: useDays(),
    reviews: useReviews(),
    skills: useSkills(),
    mistakes: useMistakes(),
    tests: useTests(),
    summary: useSummary(today),
    explored: useExplored(),
    practice: usePractice(today),
  };
  const steps = sessionSteps(kind, data, today);
  const next = steps.find((step) => !isDone(step));
  const level = plan?.level ?? current;
  const lesson = lessonStart(level, {}, places, progress);
  const chapter = kanjiOf(level, lesson.chapter);
  const studied = chapter.filter((item) => isKanjiStudied(progress, item)).length;
  const chapterTitle = chapterTitles[level]?.[lesson.chapter - 1]?.[language] ?? "";
  const continueText = (to: WordLevel, title = "") =>
    text("continueLevel", { level: to }) + (title ? `: ${title}` : "");

  const nameOf = (step: Step) =>
    step.name === "lesson" ? continueText(level, chapterTitle) : text(`step_${step.name}`);

  return (
    <>
      <section className="rounded-3xl bg-rose-100 p-5">
        <div className="flex items-center gap-4">
          <SakuraFlower
            face
            petals={steps.length ? Math.floor((steps.filter(isDone).length / steps.length) * 5) : 5}
            className="h-20 w-20 shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-balance text-xl font-black leading-9 text-stone-950 md:text-2xl">
              {text("nextTitle")}
            </h1>
            <p className="font-bold leading-7 text-stone-700">
              {next
                ? `${text(`step_${next.name}`)}: ${text("stepOf", { n: next.done, total: next.total })}`
                : text(steps.length ? "nextDone" : "nextNothing")}
            </p>
          </div>
        </div>
        {!next ? (
          <Link href={`/study?level=${level}`} className={mainButton}>
            {continueText(level, chapterTitle)}
          </Link>
        ) : next.explore ? (
          <button type="button" onClick={() => explore(next.explore!)} className={mainButton}>
            {nameOf(next)}
          </button>
        ) : (
          <Link href={next.href} className={mainButton}>
            {nameOf(next)}
          </Link>
        )}
      </section>

      <section className="mt-4 rounded-3xl border border-rose-200 bg-white p-5">
        <h2 className="font-black leading-7 text-stone-950">{text("sessionTitle")}</h2>
        <div className="mt-2 flex flex-wrap gap-1 rounded-2xl bg-rose-100 p-1">
          {sessionKinds.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={kind === item}
              onClick={() => saveSessionKind(item)}
              className={`min-h-11 flex-auto rounded-xl px-3 py-1 text-sm font-black leading-6 ${
                kind === item ? "bg-white text-rose-800" : "text-stone-700"
              }`}
            >
              {text(`session_${item}`)}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm leading-7 text-stone-600">{text(`sessionText_${kind}`)}</p>
        {steps.length ? (
          <ol className="mt-2 divide-y divide-rose-100">
            {steps.map((step) => {
              const row = "flex min-h-12 w-full items-center gap-3 py-2 text-left font-bold leading-7";
              const inside = (
                <>
                  <span
                    aria-hidden="true"
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-black ${
                      isDone(step) ? "bg-emerald-50 text-emerald-800" : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {isDone(step) ? "✓" : "・"}
                  </span>
                  <span className="min-w-0 flex-1">{text(`step_${step.name}`)}</span>
                  <span className="shrink-0 text-sm font-black text-stone-600">
                    {isDone(step)
                      ? text("stepDone")
                      : text(step.done ? "stepGoing" : "stepOf", { n: step.done, total: step.total })}
                  </span>
                </>
              );
              return (
                <li key={step.name}>
                  {step.explore ? (
                    <button type="button" onClick={() => explore(step.explore!)} className={row}>
                      {inside}
                    </button>
                  ) : (
                    <Link href={step.href} className={row}>
                      {inside}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        ) : null}
        <p className="mt-2 text-sm leading-7 text-stone-600">{text("sessionPause")}</p>
      </section>

      <section className="mt-4 rounded-3xl border border-rose-200 bg-white p-5">
        <p className="font-black leading-7 text-stone-950">
          {level} / {text("chapterN", { n: lesson.chapter })}: {chapterTitle}
        </p>
        <progress
          aria-hidden="true"
          value={studied}
          max={chapter.length}
          className="sakura-progress mt-2 block h-3 w-full"
        />
        <p className="mt-1 text-sm font-bold leading-7 text-stone-600">
          {text("chapterStudiedOf", { n: studied, total: chapter.length })}
        </p>
        <div className="mt-2 flex flex-wrap gap-x-5">
          {[
            ...(level !== current
              ? [{ href: `/study?level=${current}`, label: continueText(current) }]
              : []),
            { href: "/plan", label: text(plan ? "openPlan" : "setGoal") },
            { href: "/stats", label: text("openStats") },
            { href: "/search", label: text("searchTitle") },
          ].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="py-2.5 text-sm font-black leading-7 text-rose-700 underline underline-offset-4"
            >
              {label}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
