"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useDays, useToday } from "../data/days";
import type { KanjiEntry } from "../data/kanjiList";
import { isKanjiStudied, kanjiOf, lessonHref, lessonStart, savePlace, usePlaces } from "../data/lesson";
import { useCurrentLevel } from "../data/level";
import { levelThemes } from "../data/levelThemes";
import { wordLevels, type WordLevel } from "../data/levelWords";
import { newToday, targetOn, usePlan } from "../data/plan";
import { studyWords, useProgress } from "../data/progress";
import { useSentences } from "../data/sentences";
import { saveStudyView, useStudyView } from "../data/studyView";
import { kanjiItem, wordItem } from "../data/itemKeys";
import BookmarkButton from "./BookmarkButton";
import ChapterTitle from "./ChapterTitle";
import ExploreButton, { TapWord } from "./ExploreButton";
import LearnedButton from "./LearnedButton";
import Meaning, { MeaningIn } from "./Meaning";
import NoteEditor from "./NoteEditor";
import ReportButton from "./ReportButton";
import WordStateMark from "./WordStateMark";
import Relations from "./Relations";
import RememberLevel from "./RememberLevel";
import SiteHeader from "./SiteHeader";
import Speak from "./Speak";
import StrokeOrder from "./StrokeOrder";
import { useText } from "./Text";
import ViewSwitch from "./ViewSwitch";

// Text the learner can try to remember first: a tap shows it.
function Hidden({ hide, children }: { hide: boolean; children: ReactNode }) {
  const text = useText();
  const [shown, setShown] = useState(false);

  return !hide || shown ? (
    children
  ) : (
    <button
      type="button"
      onClick={() => setShown(true)}
      className="min-h-9 rounded-lg bg-rose-100 px-4 py-1 text-sm font-black text-rose-800"
    >
      {text("show")}
    </button>
  );
}

function KanjiLesson({ item }: { item: KanjiEntry }) {
  const text = useText();
  const { hideReadings, hideMeanings } = useStudyView();
  const sentences = useSentences(item.level);

  return (
    <>
      <section className="relative mt-4 rounded-3xl border border-rose-200 bg-white p-5 text-center">
        <BookmarkButton item={kanjiItem(item)} className="absolute right-3 top-3" />
        <h1 className="text-9xl font-black leading-tight text-stone-950">{item.kanji}</h1>
        <div className="mt-2">
          <StrokeOrder kanji={item.kanji} />
        </div>
        <div className="mt-4">
          <Hidden hide={hideMeanings}>
            <MeaningIn language="my">
              <p className="text-2xl font-black text-stone-950">{item.meaningMM}</p>
            </MeaningIn>
            <MeaningIn language="en">
              <p className="mt-1 text-lg font-bold text-stone-600">{item.meaning}</p>
            </MeaningIn>
          </Hidden>
        </div>
        <div className="mt-4">
          <Hidden hide={hideReadings}>
            <dl className="mx-auto grid max-w-md grid-cols-2 gap-3">
              {(["on", "kun"] as const).map((kind) => (
                <div key={kind} className="rounded-2xl bg-rose-50 p-3">
                  <dt className="text-sm font-black text-stone-500">{text(kind)}</dt>
                  <dd className="mt-1 font-bold leading-7 text-stone-950">
                    {(kind === "on" ? item.onyomi : item.kunyomi) || text("none")}
                  </dd>
                </div>
              ))}
            </dl>
          </Hidden>
        </div>
        <div className="mt-3">
          <NoteEditor item={kanjiItem(item)} cover={hideMeanings || hideReadings} />
        </div>
      </section>

      <h2 className="mt-6 text-lg font-black text-stone-950">{text("mainWords")}</h2>
      <ul className="mt-2 grid gap-3">
        {item.words.map((word) => {
          const sentence = sentences?.[word.word];
          return (
            <li key={word.slug} className="rounded-3xl border border-rose-200 bg-white p-4">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <TapWord word={word.word} className="text-3xl font-black text-stone-950" />
                  <div className="mt-3">
                    <Hidden hide={hideReadings}>
                      <p className="font-bold text-rose-700">{word.reading}</p>
                    </Hidden>
                  </div>
                  <div className="mt-1">
                    <Hidden hide={hideMeanings}>
                      <p className="leading-7 text-stone-700"><Meaning of={word.meanings} /></p>
                    </Hidden>
                  </div>
                  <div className="mt-2">
                    <WordStateMark word={word} />
                  </div>
                  <ExploreButton
                    item={wordItem(word)}
                    className="min-h-11 text-sm font-black text-rose-700 underline underline-offset-4"
                  >
                    {text("wordDetail")}
                  </ExploreButton>
                </div>
                <div className="flex shrink-0 flex-col gap-2">
                  <LearnedButton word={word} />
                  <Speak say={word.reading} />
                  <BookmarkButton item={wordItem(word)} />
                </div>
              </div>
              {sentence ? (
                <div className="mt-3 border-t border-rose-100 pt-3">
                  <div className="flex items-start justify-between gap-3">
                    <p lang="ja" className="text-lg font-bold leading-8 text-stone-950">
                      {sentence.ja}
                    </p>
                    <Speak say={sentence.ja} className="shrink-0" />
                  </div>
                  <div className="mt-1">
                    <Hidden hide={hideReadings}>
                      <p lang="ja" className="text-sm font-bold text-rose-700">
                        {sentence.reading}
                      </p>
                    </Hidden>
                  </div>
                  <div className="mt-1">
                    <Hidden hide={hideMeanings}>
                      <MeaningIn language="my">
                        <p className="leading-7 text-stone-700">{sentence.my}</p>
                      </MeaningIn>
                      <MeaningIn language="en">
                        <p className="leading-7 text-stone-700">{sentence.en}</p>
                      </MeaningIn>
                    </Hidden>
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      <h2 className="mb-2 mt-6 text-lg font-black text-stone-950">{text("relatedKanji")}</h2>
      <Relations item={item} />
      <div className="mt-3">
        <ReportButton item={kanjiItem(item)} />
      </div>
    </>
  );
}

export default function FocusLesson() {
  const text = useText();
  const params = useSearchParams();
  const current = useCurrentLevel();
  const places = usePlaces();
  const progress = useProgress();
  const plan = usePlan();
  const days = useDays();
  const today = useToday();
  const view = useStudyView();
  const [ended, setEnded] = useState<"" | "goal" | "chapter">("");

  const level =
    wordLevels.find((item) => item === params.get("level")) ?? ((current || "N5") as WordLevel);
  const item = lessonStart(
    level,
    { chapter: Number(params.get("chapter")) || undefined, kanji: params.get("kanji") },
    places,
    progress,
  );
  const theme = levelThemes[item.level];
  const list = kanjiOf(item.level, item.chapter);
  const index = list.indexOf(item);
  const studied = list.filter((other) => isKanjiStudied(progress, other)).length;
  const levelList = kanjiOf(item.level);
  const following = levelList[levelList.indexOf(item) + 1];
  const previous = levelList[levelList.indexOf(item) - 1];

  // A first look at the page is not a place yet: on a new device it would hide
  // the place that the account still has to bring.
  const chosen = params.has("kanji") || params.has("chapter");
  useEffect(() => {
    if (chosen) {
      savePlace(item);
    }
  }, [chosen, item]);

  function open(next: KanjiEntry | undefined) {
    if (!next) {
      return;
    }
    setEnded("");
    // The address keeps the place, so Back from a word returns to this kanji.
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?level=${next.level}&kanji=${encodeURIComponent(next.kanji)}`,
    );
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function finish() {
    const before = plan ? newToday(plan, days, today) : 0;
    const added = studyWords(item.words);
    const inPlan = plan?.level === item.level;

    if (plan && inPlan && before < targetOn(plan, today) && before + added >= targetOn(plan, today)) {
      setEnded("goal");
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (index === list.length - 1) {
      setEnded("chapter");
      window.scrollTo({ top: 0, behavior: "instant" });
    } else {
      open(following);
    }
  }

  const switchButton = (key: "hideReadings" | "hideMeanings") => (
    <button
      type="button"
      aria-pressed={view[key]}
      onClick={() => saveStudyView({ ...view, [key]: !view[key] })}
      className={`min-h-11 rounded-xl px-4 py-2 text-sm font-black ${
        view[key] ? "bg-rose-700 text-white" : "bg-rose-100 text-stone-950"
      }`}
    >
      {text(key)}
    </button>
  );

  return (
    <main className="sakura-page min-h-screen text-stone-950">
      <SiteHeader level={item.level} />
      <RememberLevel level={item.level} />
      <div className="mx-auto max-w-2xl px-5 py-5">
        <ViewSwitch view="focus" level={item.level} chapter={item.chapter} kanji={item.kanji} />

        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="min-w-0 font-black leading-7">
            <span className={`mr-2 rounded-md px-2 py-1 text-sm ${theme.badge}`}>
              {item.level}
            </span>
            <ChapterTitle level={item.level} chapter={item.chapter} />
          </p>
          <span className="shrink-0 text-sm font-black text-stone-600">
            {index + 1} / {list.length}
          </span>
        </div>
        <progress
          aria-label={text("studiedKanji", { n: studied, total: list.length })}
          value={studied}
          max={list.length}
          className="sakura-progress mt-2 block h-3 w-full"
        />
        <p className="mt-1 text-sm font-bold text-stone-600">
          {text("studiedKanji", { n: studied, total: list.length })}
        </p>

        {ended ? (
          <section role="status" className="mt-6 rounded-3xl bg-rose-100 p-6 text-center">
            <h1 className="text-2xl font-black">
              {text(ended === "goal" ? "goalReached" : "chapterStudied")}
            </h1>
            <p className="mt-2 leading-7 text-stone-700">{text("nowRecall")}</p>
            <div className="mt-5 grid gap-3">
              <Link
                href="/today"
                className="rounded-full bg-rose-700 px-6 py-4 font-black text-white hover:bg-rose-800"
              >
                {text("summaryTitle")}
              </Link>
              {ended === "chapter" ? (
                <Link
                  href={`/chapter?level=${item.level}&chapter=${item.chapter}`}
                  className="rounded-full bg-white px-6 py-4 font-black text-rose-800"
                >
                  {text("chapterPractice")}
                </Link>
              ) : null}
              {following ? (
                <button
                  type="button"
                  onClick={() => open(following)}
                  className="rounded-full bg-white px-6 py-4 font-black text-rose-800"
                >
                  {text("keepLearning")}
                </button>
              ) : null}
            </div>
          </section>
        ) : (
          <>
            <div className="mt-3 flex flex-wrap gap-2">
              {switchButton("hideReadings")}
              {switchButton("hideMeanings")}
            </div>
            <KanjiLesson
              key={`${item.kanji}-${view.hideReadings}-${view.hideMeanings}`}
              item={item}
            />
            <button
              type="button"
              onClick={finish}
              className="mt-6 w-full rounded-full bg-rose-700 px-6 py-4 text-lg font-black text-white transition hover:bg-rose-800"
            >
              {text("studiedNext")}
            </button>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {([["previous", previous], ["next", following]] as const).map(([label, to]) => (
                <button
                  key={label}
                  type="button"
                  disabled={!to}
                  onClick={() => open(to)}
                  className="rounded-full border border-rose-200 bg-white px-5 py-3 font-black disabled:opacity-40"
                >
                  {text(label)}
                </button>
              ))}
            </div>
            <p className="mt-3 text-center text-sm leading-6 text-stone-600">
              {text("studiedNote")}
            </p>
          </>
        )}
      </div>
    </main>
  );
}

// The one link that brings a learner back to their lesson.
export function ContinueLesson({ level }: { level: WordLevel }) {
  const text = useText();
  const item = lessonStart(level, {}, usePlaces(), useProgress());

  return (
    <Link
      href={lessonHref(level, item)}
      className="flex items-center gap-4 rounded-3xl bg-rose-700 p-4 text-white transition hover:bg-rose-800"
    >
      <span className="text-5xl font-black leading-tight">{item.kanji}</span>
      <span className="min-w-0">
        <span className="block text-lg font-black">{text("continueLevel", { level })}</span>
        <ChapterTitle level={level} chapter={item.chapter} className="block text-sm font-bold" />
      </span>
    </Link>
  );
}
