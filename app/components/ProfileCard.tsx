"use client";

import { useState } from "react";
import { avatars, NAME_LENGTH, saveProfile, useProfile } from "../data/profile";
import { useAccount } from "../data/accountState";
import AccountPanel from "./AccountPanel";
import Avatar from "./Avatar";
import { useText } from "./Text";

export default function ProfileCard() {
  const text = useText();
  const profile = useProfile();
  const account = useAccount();
  const [editing, setEditing] = useState(false);
  const name = profile.name.trim() || (account ? "Sakura" : text("guest"));

  return (
    <section className="rounded-3xl bg-rose-100 p-5 md:p-8">
      <div className="flex items-center gap-4">
        <Avatar name={profile.avatar} className="h-24 w-24 border-4 border-white" />
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-black leading-snug text-stone-950 md:text-4xl">
            {text("hello", { name })}
          </h1>
          <span className="mt-2 inline-block max-w-full break-all rounded-2xl bg-white px-3 py-1 text-sm font-black text-rose-800">
            {account ? account.email || text("account") : text("guest")}
          </span>
        </div>
      </div>

      {editing ? (
        <form
          className="mt-4 rounded-2xl bg-white p-4"
          onSubmit={(event) => {
            event.preventDefault();
            setEditing(false);
          }}
        >
          <label className="block font-black">
            {text("yourName")}
            <input
              value={profile.name}
              maxLength={NAME_LENGTH}
              autoComplete="nickname"
              onChange={(event) =>
                saveProfile({ ...profile, name: event.target.value })
              }
              className="mt-2 w-full rounded-xl border border-rose-200 bg-white px-4 py-3 text-lg font-bold"
            />
          </label>
          <fieldset className="mt-4">
            <legend className="font-black">{text("chooseAvatar")}</legend>
            <div className="mt-2 grid grid-cols-4 gap-3 sm:grid-cols-8">
              {avatars.map((avatar) => (
                <button
                  key={avatar}
                  type="button"
                  aria-label={avatar}
                  aria-pressed={profile.avatar === avatar}
                  onClick={() => saveProfile({ ...profile, avatar })}
                  className={`rounded-full border-4 transition ${
                    profile.avatar === avatar ? "border-rose-700" : "border-transparent"
                  }`}
                >
                  <Avatar name={avatar} className="aspect-square w-full" />
                </button>
              ))}
            </div>
          </fieldset>
          <button
            type="submit"
            className="mt-4 rounded-full bg-rose-700 px-6 py-3 font-black text-white"
          >
            {text("done")}
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="mt-4 rounded-full bg-white px-5 py-3 text-sm font-black text-rose-800"
        >
          {text("editProfile")}
        </button>
      )}
      <AccountPanel />
    </section>
  );
}
