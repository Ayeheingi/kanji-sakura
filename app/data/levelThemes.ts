import type { JLPTLevel } from "./kanjiData";

export type LevelTheme = {
  page: string;
  panel: string;
  primaryButton: string;
  outlineButton: string;
  badge: string;
  soft: string;
  softAlt: string;
  text: string;
  accentText: string;
  hoverBorder: string;
  focus: string;
};

const shared = {
  page: "sakura-page",
  panel: "border-rose-200 bg-white",
  primaryButton: "bg-rose-700 text-white hover:bg-rose-800",
  outlineButton: "border-rose-200 bg-white text-stone-950 hover:bg-rose-50",
  softAlt: "bg-rose-50 text-stone-950",
  text: "text-stone-950",
  accentText: "text-rose-700",
  hoverBorder: "hover:border-rose-300",
  focus: "focus:border-rose-500 focus:ring-rose-100",
};

// One sakura look for the whole app; each level only has its own petal tint.
export const levelThemes: Record<JLPTLevel, LevelTheme> = {
  N5: {
    ...shared,
    badge: "bg-(--tint-n5) text-stone-950",
    soft: "bg-(--tint-n5) text-stone-950",
  },
  N4: {
    ...shared,
    badge: "bg-(--tint-n4) text-stone-950",
    soft: "bg-(--tint-n4) text-stone-950",
  },
  N3: {
    ...shared,
    badge: "bg-(--tint-n3) text-stone-950",
    soft: "bg-(--tint-n3) text-stone-950",
  },
  N2: {
    ...shared,
    badge: "bg-(--tint-n2) text-stone-950",
    soft: "bg-(--tint-n2) text-stone-950",
  },
  N1: {
    ...shared,
    badge: "bg-(--tint-n1) text-stone-950",
    soft: "bg-(--tint-n1) text-stone-950",
  },
};
