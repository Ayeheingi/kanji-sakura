import { wordLevels, type WordLevel } from "./levelWords";
import { usePlan } from "./plan";
import { createStore } from "./store";

// The level the learner studied last on this device. "" = none yet.
const store = createStore<WordLevel | "">("kanji-sakura-level", "", (value) =>
  wordLevels.includes(value as WordLevel) ? (value as WordLevel) : "",
);

export function rememberLevel(level: WordLevel) {
  if (store.read() !== level) {
    store.write(level);
  }
}

// The level for links that do not name one: the last one studied, then the
// level of the study plan. "" for somebody who has not started.
export function useCurrentLevel(): WordLevel | "" {
  const last = store.use();
  const plan = usePlan();
  return last || (plan?.level ?? "");
}
