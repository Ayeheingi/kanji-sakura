import type { Metadata } from "next";
import SiteHeader from "../components/SiteHeader";
import Stats from "../components/Stats";
import Text from "../components/Text";

export const metadata: Metadata = {
  title: "My Learning in Numbers",
  description: "Words studied, reviews, right answers and chapters, each counted on its own.",
};

export default function StatsPage() {
  return (
    <main className="sakura-page min-h-screen text-stone-950">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 py-6 md:py-10">
        <h1 className="text-3xl font-black leading-normal md:text-5xl">
          <Text k="statsTitle" />
        </h1>
        <Stats />
      </div>
    </main>
  );
}
