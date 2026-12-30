import type { Metadata } from "next";
import DailySummary from "../components/DailySummary";
import SiteHeader from "../components/SiteHeader";
import Text from "../components/Text";

export const metadata: Metadata = {
  title: "Today's Summary",
  description: "The kanji and words you studied today, with covered answers.",
};

export default function TodayPage() {
  return (
    <main className="sakura-page min-h-screen text-stone-950">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 py-6 md:py-10">
        <h1 className="text-3xl font-black md:text-5xl">
          <Text k="summaryTitle" />
        </h1>
        <DailySummary />
      </div>
    </main>
  );
}
