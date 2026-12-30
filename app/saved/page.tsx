import type { Metadata } from "next";
import { Suspense } from "react";
import Notebook from "../components/Notebook";
import SiteHeader from "../components/SiteHeader";
import Text from "../components/Text";

export const metadata: Metadata = {
  title: "My Notebook",
  description: "The kanji and words you saved, your notes, your mistakes and your own lists.",
};

export default function SavedPage() {
  return (
    <main className="sakura-page min-h-screen text-stone-950">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 py-6 md:py-10">
        <h1 className="text-3xl font-black md:text-5xl">
          <Text k="notebookTitle" />
        </h1>
        <Suspense>
          <Notebook />
        </Suspense>
      </div>
    </main>
  );
}
