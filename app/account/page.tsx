import type { Metadata } from "next";
import { Suspense } from "react";
import AccountForm from "../components/AccountForm";
import SiteHeader from "../components/SiteHeader";

export const metadata: Metadata = {
  title: "Account",
  description: "Sign in or sign up to keep your progress on all your devices.",
};

export default function AccountPage() {
  return (
    <main className="min-h-screen sakura-page text-stone-950">
      <SiteHeader />
      <div className="mx-auto max-w-md px-5 py-6 md:py-10">
        <Suspense fallback={<div className="min-h-96" />}>
          <AccountForm />
        </Suspense>
      </div>
    </main>
  );
}
