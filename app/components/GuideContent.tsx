"use client";

import Link from "next/link";
import { jlptLevels } from "../data/kanjiData";
import { countKanji } from "../data/kanjiList";
import { levelThemes } from "../data/levelThemes";
import { useCurrentLevel } from "../data/level";
import { wordLevelCounts } from "../data/levelWords";
import Icon, { type IconName } from "./Icon";
import { usePreferences, type AppLanguage } from "./PreferencesProvider";
import SakuraFlower from "./SakuraFlower";
import { useText } from "./Text";

const studySteps = (level: string): { icon: IconName; href: string }[] => [
  { icon: "plan", href: "/plan" },
  { icon: "learn", href: `/learn?level=${level}` },
  { icon: "practice", href: `/practice?level=${level}` },
  { icon: "quiz", href: `/quiz?mode=word-reading&level=${level}` },
  { icon: "guide", href: "/profile" },
];

type Guide = {
  intro: string;
  dayTitle: string;
  steps: { title: string; text: string }[];
  levelTitle: string;
  levelIntro: string;
  levels: Record<(typeof jlptLevels)[number], string>;
  tipsTitle: string;
  tips: string[];
};

const guides: Record<AppLanguage, Guide> = {
  en: {
    intro: "Ten or fifteen minutes every day works better than one long day a week.",
    dayTitle: "One study day, step by step",
    steps: [
      { title: "Open the plan", text: "See today's words. If they feel like too many, choose a smaller number." },
      { title: "Read the kanji", text: "Look at the shape, the meaning and two example words. Read the words aloud." },
      { title: "Write it", text: "Watch the stroke order, then write the kanji from memory, in the app or on paper." },
      { title: "Test yourself", text: "Take the quiz without looking back. A mistake shows you what to study next." },
      { title: "Review", text: "Words come back after 1, 3, 7 and more days. Do the review before new words." },
    ],
    levelTitle: "From N5 to N1",
    levelIntro: "Finish most of one level before you open the next. The levels here are a guide: JLPT does not publish an official kanji list.",
    levels: {
      N5: "Learn hiragana and katakana first. Then learn each kanji together with its words.",
      N4: "Many verbs appear. Learn the kanji and its okurigana as one word.",
      N3: "Compound words grow. Learn the on reading from words you already know.",
      N2: "Watch kanji that look alike and use the “Pick the kanji” quiz often. Read short news.",
      N1: "Study by theme and read real texts. Meet a word in a sentence before you memorise it.",
    },
    tipsTitle: "Small tips",
    tips: [
      "Do not learn every reading of a kanji at once. Learn it through words.",
      "Two kanji look the same? Write them side by side and mark the part that differs.",
      "Missed a day? Just start again today. Do not double the number.",
    ],
  },
  ja: {
    intro: "週に1日長く勉強するより、毎日10〜15分のほうが覚えやすくなります。",
    dayTitle: "1日の学習の流れ",
    steps: [
      { title: "プランを開く", text: "今日の単語を見ます。多いと感じたら、数を減らしましょう。" },
      { title: "漢字を読む", text: "形、意味、例の言葉を2つ見て、声に出して読みます。" },
      { title: "書いてみる", text: "書き順を見てから、アプリか紙に、見ないで書きます。" },
      { title: "確かめる", text: "見ないでクイズに答えます。間違いは、次に学ぶことを教えてくれます。" },
      { title: "復習する", text: "単語は1日、3日、7日と間をあけて戻ってきます。新しい単語より先に復習しましょう。" },
    ],
    levelTitle: "N5からN1まで",
    levelIntro: "1つのレベルをほぼ終えてから次へ進みましょう。JLPTは公式の漢字リストを公開していないため、ここのレベルは目安です。",
    levels: {
      N5: "まずひらがなとカタカナを覚えます。漢字は言葉といっしょに覚えましょう。",
      N4: "動詞が増えます。漢字と送りがなを1つの言葉として覚えましょう。",
      N3: "熟語が増えます。知っている言葉から音読みを覚えましょう。",
      N2: "似ている漢字に注意して、「漢字を選ぶ」クイズをよく使いましょう。短いニュースも読みましょう。",
      N1: "テーマごとに学び、本物の文章を読みます。暗記する前に文の中で言葉に出会いましょう。",
    },
    tipsTitle: "ちょっとしたコツ",
    tips: [
      "1つの漢字の読み方を全部一度に覚えなくても大丈夫。言葉を通して覚えましょう。",
      "似ている漢字は、並べて書いて違う部分に印をつけましょう。",
      "休んでしまっても、今日からまた始めましょう。数を2倍にしなくて大丈夫です。",
    ],
  },
  my: {
    intro: "တစ်ပတ်မှာ တစ်ရက်တည်း အကြာကြီး လေ့လာတာထက် နေ့တိုင်း ၁၀ မိနစ်၊ ၁၅ မိနစ် လေ့လာတာက ပိုမှတ်မိပါတယ်။",
    dayTitle: "တစ်ရက်တာ လေ့လာနည်း အဆင့်ဆင့်",
    steps: [
      { title: "အစီအစဉ်ကို ဖွင့်ပါ", text: "ဒီနေ့ လေ့လာမယ့် စကားလုံးတွေကို ကြည့်ပါ။ များတယ်ထင်ရင် အရေအတွက်ကို လျှော့ပါ။" },
      { title: "Kanji ကို ဖတ်ပါ", text: "ပုံစံ၊ အဓိပ္ပာယ်နဲ့ ဥပမာစကားလုံး ၂ လုံးကို ကြည့်ပြီး အသံထွက်ဖတ်ပါ။" },
      { title: "ရေးကြည့်ပါ", text: "ရေးနည်းအစဉ်ကို ကြည့်ပြီး app ထဲမှာဖြစ်ဖြစ်၊ စာရွက်ပေါ်မှာဖြစ်ဖြစ် မကြည့်ဘဲ ရေးကြည့်ပါ။" },
      { title: "ကိုယ့်ကိုယ်ကိုယ် စစ်ပါ", text: "ပြန်မကြည့်ဘဲ စာမေးပွဲ ဖြေပါ။ မှားတာက နောက်ဘာလေ့လာရမလဲဆိုတာ ပြပေးပါတယ်။" },
      { title: "ပြန်နွှေးပါ", text: "စကားလုံးတွေက ၁ ရက်၊ ၃ ရက်၊ ၇ ရက် စသဖြင့် ခြားပြီး ပြန်လာပါမယ်။ အသစ်မလေ့လာခင် အရင်ပြန်နွှေးပါ။" },
    ],
    levelTitle: "N5 ကနေ N1 အထိ",
    levelIntro: "Level တစ်ခုကို အများစု သိပြီးမှ နောက်တစ်ခုကို ဆက်ပါ။ JLPT က တရားဝင် kanji စာရင်း ထုတ်မပေးထားလို့ ဒီက Level ခွဲထားတာက လမ်းညွှန်အဖြစ်ပါ။",
    levels: {
      N5: "Hiragana နဲ့ katakana ကို အရင်လေ့လာပါ။ ပြီးရင် kanji ကို စကားလုံးနဲ့ တွဲမှတ်ပါ။",
      N4: "ကြိယာတွေ များလာပါမယ်။ Kanji နဲ့ နောက်က hiragana ကို စကားလုံးတစ်လုံးအဖြစ် တွဲမှတ်ပါ။",
      N3: "Kanji နှစ်လုံးတွဲ စကားလုံးတွေ များလာပါမယ်။ သိပြီးသားစကားလုံးကနေ အွန်းဖတ်သံကို မှတ်ပါ။",
      N2: "ဆင်တူ kanji တွေကို သတိထားပြီး “Kanji ရွေးရန်” မေးခွန်းကို မကြာခဏ ဖြေပါ။ သတင်းတိုလေးတွေလည်း ဖတ်ပါ။",
      N1: "ခေါင်းစဉ်အလိုက် လေ့လာပြီး စာအစစ်တွေ ဖတ်ပါ။ အလွတ်မကျက်ခင် ဝါကျထဲမှာ စကားလုံးကို အရင်တွေ့အောင် ဖတ်ပါ။",
    },
    tipsTitle: "အကြံပြုချက်လေးများ",
    tips: [
      "Kanji တစ်လုံးရဲ့ အသံထွက်အားလုံးကို တစ်ခါတည်း မကျက်ပါနဲ့။ စကားလုံးကနေတစ်ဆင့် မှတ်ပါ။",
      "ဆင်တူ kanji နှစ်လုံးကို ဘေးချင်းကပ်ရေးပြီး မတူတဲ့နေရာကို အမှတ်လုပ်ပါ။",
      "တစ်ရက် ပျက်သွားရင် ဒီနေ့ ပြန်စလိုက်ပါ။ အရေအတွက်ကို နှစ်ဆ မလုပ်ပါနဲ့။",
    ],
  },
};

export default function GuideContent() {
  const steps = studySteps(useCurrentLevel() || "N5");
  const text = useText();
  const { language } = usePreferences();
  const guide = guides[language];

  return (
    <div className="mx-auto max-w-3xl px-5 py-6 md:py-10">
      <div className="flex items-center gap-4">
        <SakuraFlower face className="h-20 w-20 shrink-0" />
        <h1 className="text-3xl font-black leading-snug md:text-5xl">
          {text("guideTitle")}
        </h1>
      </div>
      <p className="mt-3 text-lg leading-8 text-stone-700">{guide.intro}</p>

      <h2 className="mt-10 text-2xl font-black">{guide.dayTitle}</h2>
      <ol className="mt-4 grid gap-3">
        {guide.steps.map((step, index) => (
          <li key={step.title}>
            <Link
              href={steps[index].href}
              className="flex items-start gap-4 rounded-3xl border border-rose-200 bg-white p-4 transition hover:border-rose-300"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-800">
                <Icon name={steps[index].icon} className="h-7 w-7" />
              </span>
              <span>
                <span className="block font-black">
                  {index + 1}. {step.title}
                </span>
                <span className="mt-1 block leading-7 text-stone-700">{step.text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <h2 className="mt-10 text-2xl font-black">{guide.levelTitle}</h2>
      <p className="mt-2 leading-7 text-stone-600">{guide.levelIntro}</p>
      <ul className="mt-4 grid gap-3">
        {jlptLevels.map((level) => (
          <li key={level}>
            <Link
              href={`/learn?level=${level}`}
              className={`block rounded-3xl p-5 ${levelThemes[level].soft}`}
            >
              <span className="flex flex-wrap items-baseline gap-x-3">
                <span className="text-2xl font-black">{level}</span>
                <span className="text-sm font-bold text-stone-700">
                  {text("nKanji", { n: countKanji(level) })} /{" "}
                  {text("nWords", { n: wordLevelCounts[level] })}
                </span>
              </span>
              <span className="mt-1 block leading-7">{guide.levels[level]}</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 text-2xl font-black">{guide.tipsTitle}</h2>
      <ul className="mt-4 grid gap-3">
        {guide.tips.map((tip) => (
          <li key={tip} className="flex gap-3 leading-7">
            <SakuraFlower className="mt-1 h-5 w-5 shrink-0" />
            {tip}
          </li>
        ))}
      </ul>
    </div>
  );
}
