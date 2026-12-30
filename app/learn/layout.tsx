import type { ReactNode } from "react";
import { pageMetadata } from "../data/site";

export const metadata = pageMetadata("/learn/", "JLPT Kanji by Chapter, N5 to N1", "All JLPT kanji from N5 to N1 in themed chapters, with readings and English and Myanmar meanings.");

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
