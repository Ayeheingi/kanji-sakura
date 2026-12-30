import type { Metadata } from "next";
import ReviewContent from "../components/ReviewContent";
import SiteHeader from "../components/SiteHeader";
import Text from "../components/Text";

export const metadata: Metadata = {
  title: "Review",
  description: "Words to review today, and the mistakes to try again.",
};

export default function ReviewPage() {
  return (
    <main className="sakura-page min-h-screen text-stone-950">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 py-6 md:py-10">
        <h1 className="text-3xl font-black md:text-5xl">
          <Text k="reviewTitle" />
        </h1>
        <ReviewContent />
      </div>
    </main>
  );
}
