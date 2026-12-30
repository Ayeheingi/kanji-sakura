import { createStore, isRecord } from "./store";

export const meaningChoices = ["both", "my", "en"] as const;
export type MeaningChoice = (typeof meaningChoices)[number];

// Choices that follow the learner to every device.
export type StudySettings = { meaning: MeaningChoice };

const store = createStore<StudySettings>(
  "kanji-sakura-settings",
  { meaning: "both" },
  (value) => ({
    meaning:
      meaningChoices.find((item) => isRecord(value) && item === value.meaning) ?? "both",
  }),
);

export const useSettings = store.use;
export const saveSettings = store.write;

const isMyanmar = (text: string) => /[\u1000-\u109f]/.test(text);

export function pickMeaning(meanings: string[], choice: MeaningChoice) {
  const picked = meanings.filter(
    (text) => text && (choice === "both" || isMyanmar(text) === (choice === "my")),
  );
  return picked.length ? picked : meanings;
}
