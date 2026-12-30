import type { ReactNode } from "react";
import { pageMetadata } from "../../data/site";

export const metadata = pageMetadata("/words/chapter/", "Chapter Words", "The JLPT words of one chapter, with readings and English and Myanmar meanings.");

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
