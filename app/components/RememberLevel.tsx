"use client";

import { useEffect } from "react";
import { rememberLevel } from "../data/level";
import type { WordLevel } from "../data/levelWords";

// Placed on study pages only: looking up a word does not change the level.
export default function RememberLevel({ level }: { level: WordLevel }) {
  useEffect(() => rememberLevel(level), [level]);
  return null;
}
