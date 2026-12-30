"use client";

import { skillNames, skillState, useSkills, type SkillState } from "../data/skills";
import { useText } from "./Text";

const looks: Record<SkillState, string> = {
  none: "border border-dashed border-stone-300 text-stone-600",
  weak: "bg-amber-50 text-amber-900",
  growing: "bg-rose-50 text-rose-800",
  strong: "bg-emerald-50 text-emerald-800",
};

// One line for each skill that the app can ask about. What was never asked is
// said to be so, and no percentages are made up.
export default function SkillMarks({ item }: { item: string }) {
  const text = useText();
  const skills = useSkills()[item];
  const asked = item.startsWith("kanji:") ? (["meaning", "writing"] as const) : skillNames.slice(0, 4);

  return skills ? (
    <section>
      <h3 className="font-black leading-7 text-stone-950">{text("skillsTitle")}</h3>
      <ul className="mt-2 flex flex-wrap gap-2">
        {asked.map((skill) => {
          const state = skillState(skills, skill);
          return (
            <li key={skill} className={`rounded-xl px-3 py-1 text-sm font-bold leading-7 ${looks[state]}`}>
              {text(`skill_${skill}`)}: {text(`skillState_${state}`)}
            </li>
          );
        })}
      </ul>
    </section>
  ) : null;
}
