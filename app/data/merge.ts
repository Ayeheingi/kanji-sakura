import { share, type TestResult } from "./chapterTests";
import { joinCollections } from "./collections";
import { joinNotes } from "./notes";
import { joinSkills } from "./skills";
import { isRecord } from "./store";

export type Saved = Record<string, unknown>;

const same = (left: unknown, right: unknown) =>
  JSON.stringify(left) === JSON.stringify(right);

// Joins the changes of two devices. `base` is what both had after the last
// sync, so an entry that differs from it was changed on that side.
export function merge(
  base: Saved,
  local: Saved,
  remote: Saved,
  resolve: (local: unknown, remote: unknown) => unknown,
): Saved {
  const merged: Saved = {};

  for (const key of new Set([...Object.keys(remote), ...Object.keys(local)])) {
    const here = local[key];
    const there = remote[key];
    let value: unknown;

    if (same(here, there) || same(here, base[key])) {
      value = there;
    } else if (same(there, base[key]) || there === undefined) {
      value = here;
    } else {
      value = here === undefined ? there : resolve(here, there);
    }

    if (value !== undefined) {
      merged[key] = value;
    }
  }

  return merged;
}

const keepAccount = (_local: unknown, remote: unknown) => remote;

// What the account stores, and what to do when both devices changed an entry.
export const savedParts: {
  name: string;
  key: string;
  resolve: (local: unknown, remote: unknown) => unknown;
}[] = [
  { name: "profile", key: "kanji-sakura-profile", resolve: keepAccount },
  { name: "plan", key: "kanji-sakura-plan", resolve: keepAccount },
  {
    name: "progress",
    key: "kanji-sakura-progress",
    resolve: (local, remote) => local === true || remote === true,
  },
  {
    name: "days",
    key: "kanji-sakura-days",
    resolve: (local, remote) =>
      Array.isArray(local) && Array.isArray(remote)
        ? Array.from(new Set([...remote, ...local]))
        : remote,
  },
  {
    name: "reviews",
    key: "kanji-sakura-reviews",
    resolve: (local, remote) =>
      isRecord(local) && isRecord(remote) && Number(local.step) > Number(remote.step)
        ? local
        : remote,
  },
  {
    // The place the learner was at last.
    name: "lesson",
    key: "kanji-sakura-lesson",
    resolve: (local, remote) =>
      isRecord(local) && isRecord(remote) && Number(local.at) > Number(remote.at)
        ? local
        : remote,
  },
  { name: "bookmarks", key: "kanji-sakura-bookmarks", resolve: keepAccount },
  { name: "difficult", key: "kanji-sakura-difficult", resolve: keepAccount },
  {
    name: "tests",
    key: "kanji-sakura-tests",
    resolve: (local, remote) =>
      isRecord(local) &&
      isRecord(remote) &&
      share(local as TestResult) > share(remote as TestResult)
        ? local
        : remote,
  },
  { name: "skills", key: "kanji-sakura-skills", resolve: joinSkills },
  {
    name: "mistakes",
    key: "kanji-sakura-mistakes",
    resolve: (local, remote) =>
      isRecord(local) && isRecord(remote) && Number(local.at) > Number(remote.at) ? local : remote,
  },
  { name: "notes", key: "kanji-sakura-notes", resolve: joinNotes },
  { name: "collections", key: "kanji-sakura-collections", resolve: joinCollections },
  { name: "settings", key: "kanji-sakura-settings", resolve: keepAccount },
];
