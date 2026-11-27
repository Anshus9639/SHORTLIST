import { Suspense } from "react";
import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Log in",
  description: "Sign in to your SHORTLIST account.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          aria-label="Loading sign-in form"
          className="h-[430px] w-full max-w-md animate-pulse rounded-2xl border border-border bg-surface/60"
        />
      }
    >
      <LoginForm />
    </Suspense>
  );
}
