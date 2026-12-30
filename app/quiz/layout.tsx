import type { ReactNode } from "react";
import { pageMetadata } from "../data/site";

export const metadata = pageMetadata("/quiz/", "Kanji Quiz", "Free JLPT kanji quiz from N5 to N1: readings, meanings and lookalike kanji.");

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
