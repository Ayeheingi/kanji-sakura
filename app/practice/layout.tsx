import type { ReactNode } from "react";
import { pageMetadata } from "../data/site";

export const metadata = pageMetadata("/practice/", "Kanji Practice", "Flip the card and type the reading or meaning of JLPT kanji words, N5 to N1.");

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
