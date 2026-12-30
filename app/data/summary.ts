import { newWords, type Days } from "./days";
import { setDifficult } from "./difficult";
import { kanjiItem, wordItem } from "./itemKeys";
import { findKanji, type KanjiEntry } from "./kanjiList";
import { allLevelWords, type LevelWord } from "./levelWords";
import { failReview } from "./reviews";
import { createStore, isRecord } from "./store";

// The daily summary: what was studied today, with the answers covered. Nothing
// here counts as an answer. Looking at one changes nothing, "remembered" is
// kept for this list only, and "difficult" brings the word back tomorrow.
export type Mark = "good" | "hard";
export type Summary = {
  day: string;
  view: "words" | "kanji";
  hideReadings: boolean;
  hideMeanings: boolean;
  onlyHard: boolean;
  shown: string[]; // "reading:word:海外": uncovered one by one
  marks: Record<string, Mark>;
};

const empty: Summary = {
  day: "",
  view: "words",
  hideReadings: true,
  hideMeanings: false,
  onlyHard: false,
  shown: [],
  marks: {},
};

const store = createStore<Summary>("kanji-sakura-summary", empty, (value) => {
  if (!isRecord(value) || typeof value.day !== "string") {
    return empty;
  }
  return {
    day: value.day,
    view: value.view === "kanji" ? "kanji" : "words",
    hideReadings: value.hideReadings !== false,
    hideMeanings: value.hideMeanings === true,
    onlyHard: value.onlyHard === true,
    shown: Array.isArray(value.shown) ? value.shown.filter((item) => typeof item === "string") : [],
    marks: isRecord(value.marks)
      ? Object.fromEntries(
          Object.entries(value.marks).filter(
            (entry): entry is [string, Mark] => entry[1] === "good" || entry[1] === "hard",
          ),
        )
      : {},
  };
});

// A new day starts with a clean list but keeps what the learner likes to hide.
export function forToday(saved: Summary, today: string): Summary {
  return saved.day === today
    ? saved
    : { ...saved, day: today, onlyHard: false, shown: [], marks: {} };
}

export function useSummary(today: string) {
  return forToday(store.use(), today);
}

export function changeSummary(today: string, changes: Partial<Summary>) {
  store.write({ ...forToday(store.read(), today), ...changes });
}

export function markItem(today: string, item: string, mark: Mark) {
  const { marks } = forToday(store.read(), today);
  changeSummary(today, { marks: { ...marks, [item]: mark } });
  setDifficult(item, mark === "hard");
  if (mark === "hard" && item.startsWith("word:")) {
    failReview(item.slice("word:".length));
  }
}

export function studiedToday(days: Days, today: string) {
  const words = newWords(days, today, allLevelWords);
  const kanji = [...new Set(words.map((word) => word.sourceKanji ?? ""))].flatMap(
    (item) => findKanji(item) ?? [],
  );
  return { words, kanji };
}

export type SummaryRow = { item: string; reading: string; meanings: string[] } & (
  | { word: LevelWord; kanji?: undefined }
  | { kanji: KanjiEntry; word?: undefined }
);

export function summaryRows(
  { words, kanji }: ReturnType<typeof studiedToday>,
  view: Summary["view"],
): SummaryRow[] {
  return view === "words"
    ? words.map((word) => ({
        item: wordItem(word),
        word,
        reading: word.reading,
        meanings: word.meanings,
      }))
    : kanji.map((entry) => ({
        item: kanjiItem(entry),
        kanji: entry,
        reading: [entry.onyomi, entry.kunyomi].filter(Boolean).join("、"),
        meanings: [entry.meaningMM, entry.meaning],
      }));
}
