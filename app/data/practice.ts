import { createStore, isRecord } from "./store";

// The practice rounds of one day: the questions of the round when it began, and
// the ones answered so far. Quizzes that are not part of the day are not here.
export type PracticeName = "exercises" | "recall";
export type PracticeRound = { keys: string[]; answered: string[] };
export type Practice = { day: string } & Partial<Record<PracticeName, PracticeRound>>;
export type PracticeState = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

const names: PracticeName[] = ["exercises", "recall"];
const empty: Practice = { day: "" };

const isTexts = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

const store = createStore<Practice>("kanji-sakura-practice", empty, (value) => {
  if (!isRecord(value) || typeof value.day !== "string") {
    return empty;
  }
  const saved: Practice = { day: value.day };
  for (const name of names) {
    const round = value[name];
    if (isRecord(round) && isTexts(round.keys) && isTexts(round.answered) && round.keys.length) {
      saved[name] = { keys: round.keys, answered: round.answered };
    }
  }
  return saved;
});

const forToday = (saved: Practice, today: string): Practice =>
  saved.day === today ? saved : { day: today };

export function usePractice(today: string) {
  return forToday(store.use(), today);
}

export const readPractice = (today: string) => forToday(store.read(), today);

// Completed only when every question of the round was answered, right or wrong.
export function practiceState(round: PracticeRound | undefined): PracticeState {
  if (!round?.answered.length) {
    return "NOT_STARTED";
  }
  return round.answered.length < round.keys.length ? "IN_PROGRESS" : "COMPLETED";
}

// `keys` are the questions of the round on screen. Asking the missed ones once
// more (`retry`) goes on with the round before it and never starts a new one.
export function recordPractice(
  name: PracticeName,
  today: string,
  keys: string[],
  key: string,
  retry = false,
) {
  const saved = readPractice(today);
  const round = saved[name];
  if (practiceState(round) === "COMPLETED") {
    return;
  }

  const goesOn = round && keys.every((item) => round.keys.includes(item));
  if (!goesOn && retry) {
    return;
  }
  const current = goesOn ? round : { keys, answered: [] };
  // A question can be in a round twice, and then it is answered twice.
  const times = (list: string[]) => list.filter((item) => item === key).length;
  if (times(current.answered) < times(current.keys)) {
    store.write({ ...saved, [name]: { ...current, answered: [...current.answered, key] } });
  }
}

export function clearPractice() {
  store.write(empty);
}
