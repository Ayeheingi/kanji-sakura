"use client";

import type { ReactNode } from "react";
import { pickMeaning, useSettings } from "../data/settings";

// Meanings in the languages the learner chose on My Page.
export default function Meaning({ of }: { of: string[] }) {
  return pickMeaning(of, useSettings().meaning).join("; ");
}

export function MeaningIn({ language, children }: { language: "my" | "en"; children: ReactNode }) {
  const { meaning } = useSettings();
  return meaning === "both" || meaning === language ? children : null;
}
