import type { Metadata } from "next";
import ProfileCard from "../components/ProfileCard";
import ProgressSummary from "../components/ProgressSummary";
import SiteHeader from "../components/SiteHeader";
import { DueCard, ExamCard, StreakCard, TodayCard } from "../components/StudyCards";
import TextSizeChoice from "../components/TextSize";
import MeaningChoice from "../components/MeaningChoice";
import { SavedLink } from "../components/Notebook";
import { Flowers, StatsLink } from "../components/Stats";
import Text from "../components/Text";

export const metadata: Metadata = {
  title: "My Page",
  description: "Your daily target, study days and learned JLPT words.",
};

export default function ProfilePage() {
  return (
    <main className="min-h-screen sakura-page text-stone-950">
      <SiteHeader />
      <div className="mx-auto max-w-5xl px-5 py-6 md:py-10">
        <ProfileCard />
        <div className="mt-4 grid items-start gap-4 md:grid-cols-2">
          <TodayCard />
          <StreakCard />
          <DueCard />
          <ExamCard />
        </div>
        <Flowers />
        <SavedLink />
        <StatsLink />
        <TextSizeChoice />
        <MeaningChoice />
        <h2 className="mt-10 text-2xl font-black text-stone-950 md:text-3xl">
          <Text k="progressTitle" />
        </h2>
        <p className="mt-2 max-w-2xl leading-7 text-stone-600">
          <Text k="progressIntro" />
        </p>
        <ProgressSummary />
      </div>
    </main>
  );
}
