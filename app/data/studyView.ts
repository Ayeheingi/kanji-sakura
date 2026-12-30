import { createStore, isRecord } from "./store";

export const textSizes = ["normal", "large", "largest"] as const;
export type TextSize = (typeof textSizes)[number];

export type StudyView = {
  hideReadings: boolean;
  hideMeanings: boolean;
  size: TextSize;
};

const store = createStore<StudyView>(
  "kanji-sakura-view",
  { hideReadings: false, hideMeanings: false, size: "normal" },
  (value) => {
    const view = isRecord(value) ? value : {};
    return {
      hideReadings: view.hideReadings === true,
      hideMeanings: view.hideMeanings === true,
      size: textSizes.find((size) => size === view.size) ?? "normal",
    };
  },
);

export const useStudyView = store.use;
export const saveStudyView = store.write;
