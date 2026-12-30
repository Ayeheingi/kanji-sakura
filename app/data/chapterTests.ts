import type { WordLevel } from "./levelWords";
import { createStore, isRecord } from "./store";

// The best result of each chapter test: { "N5-1": { right, total, day } }.
// Passing says the chapter is finished. It does not make a word "remembered":
// only the later reviews do.
export type TestResult = { right: number; total: number; day: string };
export type TestResults = Record<string, TestResult>;

export const TEST_SIZE = 20;
const PASS = 0.8;

const store = createStore<TestResults>("kanji-sakura-tests", {}, (value) =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).filter(
          (entry): entry is [string, TestResult] =>
            isRecord(entry[1]) &&
            typeof entry[1].right === "number" &&
            typeof entry[1].total === "number" &&
            typeof entry[1].day === "string",
        ),
      )
    : {},
);

export const useTests = store.use;
export const testKey = (level: WordLevel, chapter: number) => `${level}-${chapter}`;
export const share = ({ right, total }: { right: number; total: number }) =>
  total ? right / total : 0;
export const isPassed = (result: { right: number; total: number }) => share(result) >= PASS;

export function saveTest(key: string, result: TestResult) {
  const old = store.read()[key];
  if (!old || share(result) >= share(old)) {
    store.write({ ...store.read(), [key]: result });
  }
}
