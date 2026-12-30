import type { Metadata } from "next";
import { Suspense } from "react";
import FocusLesson from "../components/FocusLesson";

export const metadata: Metadata = {
  title: "Lesson",
  description: "Learn one kanji at a time, with its words and example sentences.",
};

export default function StudyPage() {
  return (
    <Suspense fallback={<main className="sakura-page min-h-screen" />}>
      <FocusLesson />
    </Suspense>
  );
}
