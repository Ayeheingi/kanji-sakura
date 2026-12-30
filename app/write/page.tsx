import type { Metadata } from "next";
import { Suspense } from "react";
import SiteHeader from "../components/SiteHeader";
import Text from "../components/Text";
import WritingPractice from "../components/WritingPractice";

export const metadata: Metadata = {
  title: "Write by Hand",
  description: "Write kanji from memory, with the stroke order checked.",
};

export default function WritePage() {
  return (
    <main className="sakura-page min-h-screen text-stone-950">
      <SiteHeader />
      <div className="mx-auto max-w-md px-5 py-5">
        <h1 className="text-2xl font-black leading-10">
          <Text k="writeTitle" />
        </h1>
        <Suspense>
          <WritingPractice />
        </Suspense>
      </div>
    </main>
  );
}
