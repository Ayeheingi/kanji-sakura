import type { Metadata } from "next";
import SiteHeader from "../components/SiteHeader";
import StudyPlan from "../components/StudyPlan";
import Text from "../components/Text";

export const metadata: Metadata = {
  title: "Study Plan",
  description: "Set a daily target and see which JLPT words to learn on each day.",
};

export default function PlanPage() {
  return (
    <main className="min-h-screen sakura-page text-stone-950">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 py-6 md:py-10">
        <h1 className="text-3xl font-black text-stone-950 md:text-5xl">
          <Text k="planTitle" />
        </h1>
        <p className="mt-2 leading-7 text-stone-600">
          <Text k="planIntro" />
        </p>
        <StudyPlan />
      </div>
    </main>
  );
}
