import type { ReactNode } from "react";
import { pageMetadata } from "../data/site";

export const metadata = pageMetadata("/words/", "JLPT Words, N5 to N1", "JLPT vocabulary from N5 to N1 with readings and English and Myanmar meanings.");

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
