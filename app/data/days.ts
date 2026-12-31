import { useSyncExternalStore } from "react";
import { createStore, isRecord } from "./store";

// What was done on each day: { "2026-12-29": ["new:食べる", "kanji:一", ...] }
// Days saved before the kinds existed hold the plain word or kanji.
export type Days = Record<string, string[]>;

// new = learned for the first time, review = was due and answered right,
// practice = any other right answer about a word
export type DayKind = "new" | "review" | "practice" | "kanji";

const KEPT_DAYS = 400;
const wordKinds = ["practice", "review", "new"]; // the later one is kept

const store = createStore<Days>("kanji-sakura-days", {}, (value) =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).filter((entry): entry is [string, string[]] =>
          Array.isArray(entry[1]),
        ),
      )
    : {},
);

export const useDays = store.use;

export function dayKey(date: Date) {
  const two = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export function parseDay(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// The day as a number, for short records.
export const dayNumber = (key: string) => {
  const day = parseDay(key);
  return Math.round(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86_400_000);
};

export function addDays(key: string, count: number) {
  const date = parseDay(key);
  date.setDate(date.getDate() + count);
  return dayKey(date);
}

function subscribeToDay(listener: () => void) {
  const timer = window.setInterval(listener, 60_000);
  document.addEventListener("visibilitychange", listener);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", listener);
  };
}

// Empty until the page runs in the browser: the server cannot know the day.
export function useToday() {
  return useSyncExternalStore(
    subscribeToDay,
    () => dayKey(new Date()),
    () => "",
  );
}

function readEntry(entry: string) {
  const [, kind, item] = entry.match(/^(new|review|practice|kanji):(.+)$/) ?? [];
  return kind ? { kind: kind as DayKind, item } : { kind: "old" as const, item: entry };
}

// A kanji and a word can be written the same, so they are told apart.
const itemKey = (entry: string) => {
  const { kind, item } = readEntry(entry);
  return kind === "kanji" ? entry : item;
};

export function countDone(days: Days, day: string) {
  return new Set((days[day] ?? []).map(itemKey)).size;
}

export function countReviews(days: Days, day: string) {
  return new Set((days[day] ?? []).filter((entry) => entry.startsWith("review:"))).size;
}

// The words learned for the first time on this day, out of `words`.
export function newWords<T extends { word: string }>(days: Days, day: string, words: T[]) {
  const learned = new Set(
    (days[day] ?? [])
      .map(readEntry)
      .filter(({ kind }) => kind === "new" || kind === "old")
      .map(({ item }) => item),
  );
  return learned.size ? words.filter(({ word }) => learned.has(word)) : [];
}

// A word that was learned on an earlier day is not new any more, even when it was
// forgotten since. Practice says nothing: a right guess does not teach a word.
export function metBefore(word: string) {
  const today = dayKey(new Date());
  return Object.entries(store.read()).some(
    ([day, items]) =>
      day < today &&
      items.some((entry) => {
        const { kind, item } = readEntry(entry);
        return kind !== "kanji" && kind !== "practice" && item === word;
      }),
  );
}

export function recordToday(item: string, kind: DayKind) {
  const days = store.read();
  const today = dayKey(new Date());
  const items = days[today] ?? [];
  const entry = `${kind}:${item}`;
  const same = items.find((other) => itemKey(other) === itemKey(entry));

  if (same) {
    const old = readEntry(same).kind;
    if (wordKinds.indexOf(kind) <= wordKinds.indexOf(old) || old === "old") {
      return;
    }
  }

  const kept = Object.entries({
    ...days,
    [today]: [...items.filter((other) => other !== same), entry],
  })
    .sort(([left], [right]) => left.localeCompare(right))
    .slice(-KEPT_DAYS);
  store.write(Object.fromEntries(kept));
}

// The learner took back the mark on a word that was new today.
export function forgetToday(word: string) {
  const days = store.read();
  const today = dayKey(new Date());
  const items = days[today] ?? [];
  const kept = items.filter((entry) => entry !== `new:${word}` && entry !== word);

  if (kept.length < items.length) {
    store.write({ ...days, [today]: kept });
  }
}

// Study days in a row. A planned rest day does not break the row, and today
// only counts once something has been answered.
export function countStreak(days: Days, today: string, isStudyDay: (day: string) => boolean) {
  const studied = (day: string) => (days[day]?.length ?? 0) > 0;
  let streak = studied(today) ? 1 : 0;

  for (let back = 1; today && back <= KEPT_DAYS; back += 1) {
    const day = addDays(today, -back);
    if (studied(day)) {
      streak += 1;
    } else if (isStudyDay(day)) {
      break;
    }
  }

  return streak;
}

export function clearDays() {
  store.write({});
}
