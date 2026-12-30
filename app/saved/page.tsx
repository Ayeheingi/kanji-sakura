import type { Metadata } from "next";
import SavedList from "../components/SavedList";
import SiteHeader from "../components/SiteHeader";
import Text from "../components/Text";

export const metadata: Metadata = {
  title: "Saved",
  description: "The kanji and words you saved for later.",
};

export default function SavedPage() {
  return (
    <main className="sakura-page min-h-screen text-stone-950">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 py-6 md:py-10">
        <h1 className="text-3xl font-black md:text-5xl">
          <Text k="savedTitle" />
        </h1>
        <SavedList />
      </div>
    </main>
  );
}
