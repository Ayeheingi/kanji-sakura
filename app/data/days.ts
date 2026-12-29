import { useSyncExternalStore } from "react";
import { createStore, isRecord } from "./store";

// What was answered right on each day: { "2026-12-29": ["食べる", ...] }
export type Days = Record<string, string[]>;

const KEPT_DAYS = 400;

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

export function recordToday(item: string) {
  const days = store.read();
  const today = dayKey(new Date());
  const items = days[today] ?? [];

  if (!items.includes(item)) {
    const kept = Object.entries({ ...days, [today]: [...items, item] })
      .sort(([left], [right]) => left.localeCompare(right))
      .slice(-KEPT_DAYS);
    store.write(Object.fromEntries(kept));
  }
}

// Study days in a row. A planned rest day does not break the row, and today
// only counts once something has been answered.
export function countStreak(days: Days, today: string, weekdays: number[]) {
  const studied = (day: string) => (days[day]?.length ?? 0) > 0;
  let streak = studied(today) ? 1 : 0;

  for (let back = 1; today && back <= KEPT_DAYS; back += 1) {
    const day = addDays(today, -back);
    if (studied(day)) {
      streak += 1;
    } else if (weekdays.includes(parseDay(day).getDay())) {
      break;
    }
  }

  return streak;
}

export function clearDays() {
  store.write({});
}
