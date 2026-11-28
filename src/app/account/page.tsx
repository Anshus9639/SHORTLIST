import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CircleCheck } from "lucide-react";

import { Container } from "@/components/shared/container";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/config/env";
import { signOutAction } from "@/lib/auth/actions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <header className="border-b border-border/60">
        <Container className="flex h-16 items-center justify-between">
          <ShortlistLogo href="/" />
          <Button asChild variant="ghost" size="sm">
            <Link href="/">Back to home</Link>
          </Button>
        </Container>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-12 sm:py-16">
        <Suspense
          fallback={
            <div
              role="status"
              aria-label="Loading your account"
              className="h-[360px] w-full max-w-md animate-pulse rounded-2xl border border-border bg-surface/60"
            />
          }
        >
          <AccountContent />
        </Suspense>
      </main>
    </div>
  );
}

async function AccountContent() {
  // Opt out of static prerendering for this user-specific content.
  // This prevents "unstable value Date.now()" errors when cookies() is accessed.
  const { connection } = await import("next/server");
  await connection();

  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) {
    redirect("/login");
  }

  const claims = data.claims;
  const email = typeof claims.email === "string" ? claims.email : "your account";
  const metadata = claims.user_metadata as Record<string, unknown> | undefined;
  const fullName =
    typeof metadata?.full_name === "string" ? metadata.full_name : null;
  const firstName = fullName?.trim().split(/\s+/)[0];

  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-surface/80 p-6 shadow-[0_24px_60px_-32px_rgb(0_0_0/0.8)] sm:p-8">
      <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-success uppercase">
        <CircleCheck className="size-3.5" aria-hidden="true" />
        Signed in
      </p>

      <h1 className="mt-5 text-2xl font-semibold tracking-[-0.02em]">
        {firstName ? `Welcome, ${firstName}.` : "You're signed in."}
      </h1>

      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Authenticated as <span className="text-foreground">{email}</span>.
      </p>

      <div className="mt-6 rounded-lg border border-border bg-background p-4">
        <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
          Milestone 1 / Foundation
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Your account is active. Candidate and company workspaces arrive in the
          next milestone.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-2">
        <Button asChild className="w-full">
          <Link href="/">Explore SHORTLIST</Link>
        </Button>
        <form action={signOutAction}>
          <Button type="submit" variant="secondary" className="w-full">
            Sign out
          </Button>
        </form>
      </div>
    </div>
  );
}
