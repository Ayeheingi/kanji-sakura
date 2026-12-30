import { readFileSync } from "node:fs";
import { n5Sentences } from "../app/data/n5Sentences";
import { sentenceLevels, type Sentences } from "../app/data/sentences";

// All example sentences, also those that the app loads from public/sentences.
export const sentences: Sentences = Object.assign(
  { ...n5Sentences },
  ...sentenceLevels
    .filter((level) => level !== "N5")
    .map((level) => JSON.parse(readFileSync(`public/sentences/${level.toLowerCase()}.json`, "utf8"))),
);
