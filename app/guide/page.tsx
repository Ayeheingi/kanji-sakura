import type { Metadata } from "next";
import GuideContent from "../components/GuideContent";
import SiteHeader from "../components/SiteHeader";

export const metadata: Metadata = {
  title: "How to Study",
  description: "A simple way to learn JLPT kanji a little every day, from N5 to N1.",
};

export default function GuidePage() {
  return (
    <main className="min-h-screen sakura-page text-stone-950">
      <SiteHeader />
      <GuideContent />
    </main>
  );
}
