"use client";

import Link from "next/link";
import { jlptLevels } from "../data/kanjiData";
import { chapterTitles } from "../data/chapterTitles";
import { useToday } from "../data/days";
import { useCurrentLevel } from "../data/level";
import { levelThemes } from "../data/levelThemes";
import type { WordLevel } from "../data/levelWords";
import { nextChapter, useProgress } from "../data/progress";
import Icon, { type IconName } from "./Icon";
import { DueCard, TodayCard } from "./StudyCards";
import InstallApp from "./InstallApp";
import { usePreferences, type AppLanguage } from "./PreferencesProvider";
import SakuraFlower from "./SakuraFlower";
import { useText } from "./Text";

type HomeText = {
  title: string;
  intro: string;
  start: string;
  search: string;
  level: string;
  levelIntro: string;
  words: string;
  ways: string;
  features: { title: string; text: string }[];
};

const copy: Record<AppLanguage, HomeText> = {
  en: {
    title: "Little by little, kanji will bloom",
    intro: "Learn JLPT kanji from N5 to N1, with meanings in English and Myanmar.",
    start: "Start with N5",
    search: "Search kanji",
    level: "Choose your level",
    levelIntro: "New to kanji? N5 is the place to begin.",
    words: "words",
    ways: "Ways to study",
    features: [
      { title: "Kanji chapters", text: "Learn readings, meanings and example words." },
      { title: "Practice", text: "Flip the card, then type what you remember." },
      { title: "Quiz", text: "Mixed questions, and your mistakes come back." },
      { title: "Study plan", text: "A daily goal, and the words for each day." },
      { title: "How to study", text: "A simple path from N5 to N1." },
      { title: "My page", text: "Your picture, your flowers and the words you know." },
    ],
  },
  ja: {
    title: "少しずつ、漢字が咲いていく",
    intro: "JLPT N5からN1の漢字を、英語とミャンマー語の意味で学べます。",
    start: "N5から始める",
    search: "漢字を探す",
    level: "レベルを選ぶ",
    levelIntro: "はじめての方はN5からどうぞ。",
    words: "語",
    ways: "学び方",
    features: [
      { title: "漢字の章", text: "読み方、意味、例の言葉を覚えます。" },
      { title: "練習", text: "カードをめくって、答えを入力します。" },
      { title: "クイズ", text: "ランダムに出題し、間違いも復習できます。" },
      { title: "学習プラン", text: "1日の目標と、日ごとの単語を決めます。" },
      { title: "学び方ガイド", text: "N5からN1までの進め方です。" },
      { title: "マイページ", text: "キャラクター、咲いた花、覚えた単語が見られます。" },
    ],
  },
  my: {
    title: "တဖြည်းဖြည်းနဲ့ Kanji တွေ ပွင့်လာမယ်",
    intro:
      "JLPT N5 ကနေ N1 အထိ Kanji တွေကို အင်္ဂလိပ်၊ မြန်မာ အဓိပ္ပာယ်တွေနဲ့ လေ့လာပါ။",
    start: "N5 က စမယ်",
    search: "Kanji ရှာမယ်",
    level: "Level ရွေးပါ",
    levelIntro: "အခုမှ စလေ့လာမယ်ဆိုရင် N5 က စပါ။",
    words: "လုံး",
    ways: "လေ့လာနည်းများ",
    features: [
      { title: "Kanji အခန်းများ", text: "အသံထွက်၊ အဓိပ္ပာယ်နဲ့ ဥပမာစကားလုံးတွေ လေ့လာပါ။" },
      { title: "လေ့ကျင့်ခန်း", text: "ကတ်ကို လှန်ကြည့်ပြီး မှတ်မိတာကို ရိုက်ထည့်ပါ။" },
      { title: "စာမေးပွဲ", text: "ရောမေးပြီး မှားတာတွေကို ပြန်လေ့ကျင့်နိုင်ပါတယ်။" },
      { title: "လေ့လာရေးအစီအစဉ်", text: "နေ့စဉ်ပန်းတိုင်နဲ့ ရက်အလိုက် စကားလုံးတွေ ကြည့်ပါ။" },
      { title: "လေ့လာနည်းလမ်းညွှန်", text: "N5 ကနေ N1 အထိ ဘယ်လိုသွားမလဲ ကြည့်ပါ။" },
      { title: "ကိုယ့်စာမျက်နှာ", text: "ကိုယ့်ပုံလေး၊ ပွင့်ပြီးပန်းတွေနဲ့ သိပြီးသားစကားလုံးတွေ ကြည့်ပါ။" },
    ],
  },
};

const featureLinks = (level: string): { icon: IconName; href: string }[] => [
  { icon: "learn", href: `/learn?level=${level}` },
  { icon: "practice", href: `/practice?level=${level}` },
  { icon: "quiz", href: `/quiz?mode=word-reading&level=${level}` },
  { icon: "plan", href: "/plan" },
  { icon: "guide", href: "/guide" },
  { icon: "profile", href: "/profile" },
];

export default function HomeContent({
  wordCounts,
}: {
  wordCounts: Record<string, number>;
}) {
  const { language } = usePreferences();
  const text = copy[language];
  const ui = useText();
  const ready = useToday() !== "";
  const progress = useProgress();
  const level = useCurrentLevel();
  const features = featureLinks(level || "N5");
  const next = level ? nextChapter(progress, level) : null;
  const chapterTitle = next ? chapterTitles[level as WordLevel]?.[next - 1]?.[language] : "";

  return (
    <>
      <section className="bg-rose-100">
        <div className="mx-auto grid max-w-5xl items-center gap-4 px-5 pb-10 pt-6 md:grid-cols-[1fr_20rem] md:gap-10 md:py-16">
          <SakuraFlower face className="sakura-bob mx-auto w-48 md:order-2 md:w-80" />
          <div className="text-center md:text-left">
            <h1 className="text-balance text-3xl font-black leading-snug text-stone-950 md:text-5xl md:leading-tight">
              {text.title}
            </h1>
            <p className="mx-auto mt-4 max-w-md leading-8 text-stone-700 md:mx-0 md:text-lg">
              {text.intro}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
              <Link
                href={
                  !level
                    ? "/learn?level=N5"
                    : next
                      ? `/learn/${level.toLowerCase()}/chapter/${next}`
                      : `/learn?level=${level}`
                }
                className={`rounded-full bg-rose-700 px-7 py-3.5 font-black text-white transition hover:bg-rose-800 ${ready ? "" : "invisible"}`}
              >
                {!level
                  ? text.start
                  : ui("continueLevel", { level }) +
                    (chapterTitle ? `: ${chapterTitle}` : "")}
              </Link>
              <Link
                href="/search"
                className="rounded-full bg-white px-7 py-3.5 font-black text-rose-800 transition hover:bg-rose-50"
              >
                {text.search}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-5 py-10">
        <InstallApp />
        <div className="mb-10 grid items-start gap-4 md:grid-cols-2">
          <TodayCard />
          <DueCard />
        </div>

        <h2 className="text-2xl font-black text-stone-950">{text.level}</h2>
        {ready && !level ? (
          <p className="mt-1 leading-7 text-stone-600">{text.levelIntro}</p>
        ) : null}
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
          {jlptLevels.map((level, index) => (
            <Link
              key={level}
              href={`/learn?level=${level}`}
              className={`rounded-3xl p-5 text-center transition hover:-translate-y-1 ${levelThemes[level].soft} ${index === 0 ? "col-span-2 md:col-span-1" : ""}`}
            >
              <span className="block text-3xl font-black">{level}</span>
              <span className="mt-1 block text-sm font-bold text-stone-600">
                {wordCounts[level].toLocaleString("en-US")} {text.words}
              </span>
            </Link>
          ))}
        </div>

        <h2 className="mt-12 text-2xl font-black text-stone-950">{text.ways}</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {features.map((feature, index) => (
            <Link
              key={feature.href}
              href={feature.href}
              className="flex items-center gap-4 rounded-3xl border border-rose-200 bg-white p-4 transition hover:border-rose-300"
            >
              <span
                aria-hidden="true"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-rose-100 text-2xl font-black text-rose-800"
              >
                <Icon name={feature.icon} className="h-8 w-8" />
              </span>
              <span className="min-w-0">
                <span className="block font-black text-stone-950">
                  {text.features[index].title}
                </span>
                <span className="mt-0.5 block text-sm leading-6 text-stone-600">
                  {text.features[index].text}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
