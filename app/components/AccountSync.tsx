"use client";

import { useEffect } from "react";
import { useAccount } from "../data/accountState";

// Guests never download the account code.
export default function AccountSync() {
  const signedIn = useAccount() !== null;

  useEffect(() => {
    if (signedIn) {
      import("../data/account").then(({ startSync }) => startSync()).catch(() => {});
    }
  }, [signedIn]);

  return null;
}
