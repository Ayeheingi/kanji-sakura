import { n4Sentences } from "./n4Sentences";
import { n5Sentences } from "./n5Sentences";

// Short example sentences written for this app. `reading` is the whole
// sentence in kana, for learners who cannot read the other kanji yet.
export type Sentence = { ja: string; reading: string; my: string; en: string };

export const sentences: Record<string, Sentence> = {
  ...n5Sentences,
  ...n4Sentences,
};
