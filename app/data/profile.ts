import { createStore, isRecord } from "./store";

export const avatars = ["sakura", "cat", "rabbit", "bear", "panda", "chick", "fox", "frog"] as const;
export type AvatarName = (typeof avatars)[number];
export type Profile = { name: string; avatar: AvatarName };

export const NAME_LENGTH = 24;

const store = createStore<Profile>(
  "kanji-sakura-profile",
  { name: "", avatar: "sakura" },
  (value) => {
    const profile = isRecord(value) ? value : {};
    return {
      name:
        typeof profile.name === "string" ? profile.name.slice(0, NAME_LENGTH) : "",
      avatar: avatars.find((item) => item === profile.avatar) ?? "sakura",
    };
  },
);

export const useProfile = store.use;
export const saveProfile = store.write;
