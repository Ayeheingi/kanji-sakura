export type JLPTLevel = "N5" | "N4" | "N3" | "N2" | "N1";

export const jlptLevels: JLPTLevel[] = ["N5", "N4", "N3", "N2", "N1"];

export const levelDescriptions: Record<JLPTLevel, string> = {
  N5: "First kanji for numbers, days, people, and simple nouns.",
  N4: "Daily-life kanji for directions, actions, feelings, and school.",
  N3: "Intermediate kanji for work, society, movement, and description.",
  N2: "Upper-intermediate kanji for news, essays, and abstract ideas.",
  N1: "Advanced kanji for formal writing, literature, and nuance.",
};
