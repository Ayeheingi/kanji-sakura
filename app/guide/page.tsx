import GuideContent from "../components/GuideContent";
import SiteHeader from "../components/SiteHeader";
import { pageMetadata } from "../data/site";

export const metadata = pageMetadata(
  "/guide/",
  "How to Study",
  "A simple way to learn JLPT kanji a little every day, from N5 to N1.",
);

export default function GuidePage() {
  return (
    <main className="min-h-screen sakura-page text-stone-950">
      <SiteHeader />
      <GuideContent />
    </main>
  );
}
