import type { Metadata } from "next";
import ProgressSummary from "../components/ProgressSummary";
import SiteHeader from "../components/SiteHeader";
import Text from "../components/Text";

export const metadata: Metadata = {
  title: "Your Progress",
  description: "See how many JLPT words you have learned at each level.",
};

export default function SummaryPage() {
  return (
    <main className="min-h-screen sakura-page text-stone-950">
      <SiteHeader />
      <div className="mx-auto max-w-5xl px-5 py-6 md:py-10">
        <h1 className="text-3xl font-black text-stone-950 md:text-5xl">
          <Text k="progressTitle" />
        </h1>
        <p className="mt-2 max-w-2xl leading-7 text-stone-600">
          <Text k="progressIntro" />
        </p>
        <ProgressSummary />
      </div>
    </main>
  );
}
