import { dayKey, parseDay } from "./days";
import { createStore, isRecord } from "./store";

// What the answers show about each word ("word:海外") or kanji ("kanji:海"), one
// skill at a time. Only answers count here: marks, bookmarks, lessons and
// looking around never do.
export type Skill = "shape" | "reading" | "meaning" | "context" | "writing";
export const skillNames: Skill[] = ["shape", "reading", "meaning", "context", "writing"];

// Days with a right answer, days with a wrong one, the last day (as a number)
// and how it went. One day counts once, so repeating an easy answer adds nothing.
type Record4 = [right: number, wrong: number, day: number, ok: 0 | 1];
export type ItemSkills = Partial<Record<Skill, Record4>>;
export type Skills = Record<string, ItemSkills>;

const STRONG = 3;

const isRecord4 = (value: unknown): value is Record4 =>
  Array.isArray(value) && value.length === 4 && value.every((part) => typeof part === "number");

const store = createStore<Skills>("kanji-sakura-skills", {}, (value) =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).flatMap(([item, skills]) => {
          const good = isRecord(skills)
            ? Object.entries(skills).filter(
                ([name, record]) => skillNames.includes(name as Skill) && isRecord4(record),
              )
            : [];
          return good.length ? [[item, Object.fromEntries(good) as ItemSkills]] : [];
        }),
      )
    : {},
);

export const useSkills = store.use;
export const readItemSkills = (item: string): ItemSkills | null => store.read()[item] ?? null;

export function restoreItemSkills(item: string, skills: ItemSkills | null) {
  const { [item]: current, ...rest } = store.read();
  if (current || skills) {
    store.write(skills ? { ...rest, [item]: skills } : rest);
  }
}

const dayNumber = (key: string) => {
  const day = parseDay(key);
  return Math.round(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86_400_000);
};

export function recordSkill(item: string, skill: Skill, ok: boolean) {
  const today = dayNumber(dayKey(new Date()));
  const saved = store.read()[item] ?? {};
  const [right, wrong, day, last] = saved[skill] ?? [0, 0, 0, 0];

  // Right again on the same day, or right after seeing the answer, says nothing
  // new. A wrong answer after a right one does.
  if (day === today && (ok || !last)) {
    return;
  }
  store.write({
    ...store.read(),
    [item]: { ...saved, [skill]: ok ? [right + 1, wrong, today, 1] : [right, wrong + 1, today, 0] },
  });
}

// none = never asked, weak = the last answer was wrong,
// growing = right so far, strong = right on three days or more
export type SkillState = "none" | "weak" | "growing" | "strong";

export function skillState(skills: ItemSkills | undefined, skill: Skill): SkillState {
  const record = skills?.[skill];
  return !record ? "none" : !record[3] ? "weak" : record[0] >= STRONG ? "strong" : "growing";
}

const rank: SkillState[] = ["weak", "none", "growing", "strong"];

// What the learner knows less; with nothing between them they take turns.
export function weakerSkill(skills: ItemSkills | undefined, pair: [Skill, Skill], turn: number) {
  const [left, right] = pair.map((skill) => rank.indexOf(skillState(skills, skill)));
  return left < right ? pair[0] : right < left ? pair[1] : pair[turn % 2];
}

// The skill with the largest share of words whose last answer was wrong. It
// takes some answers before anything is said.
const ENOUGH = 8;

export function weakestSkill(skills: Skills): { skill: Skill; weak: number; asked: number } | null {
  const counts = skillNames.map((skill) => {
    const states = Object.values(skills)
      .map((item) => skillState(item, skill))
      .filter((state) => state !== "none");
    return { skill, weak: states.filter((state) => state === "weak").length, asked: states.length };
  });
  return (
    counts
      .filter(({ asked, weak }) => asked >= ENOUGH && weak / asked >= 0.2)
      .sort((left, right) => right.weak / right.asked - left.weak / left.asked)[0] ?? null
  );
}

// Two devices: each skill keeps the longer history.
export function joinSkills(local: unknown, remote: unknown) {
  if (!isRecord(local) || !isRecord(remote)) {
    return remote;
  }
  const count = (value: unknown) => (isRecord4(value) ? value[0] + value[1] : -1);
  const joined: Record<string, unknown> = { ...remote };
  Object.entries(local).forEach(([skill, record]) => {
    if (count(record) > count(remote[skill])) {
      joined[skill] = record;
    }
  });
  return joined;
}

export const clearSkills = () => store.write({});
