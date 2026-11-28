import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { hasCandidateProfile } from "@/lib/candidate/actions";
import { isSupabaseConfigured } from "@/config/env";

export const metadata: Metadata = {
  title: "Candidate Settings · SHORTLIST",
  description: "Manage your candidate profile settings on SHORTLIST.",
};

export default function CandidateSettingsPage() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />

      <header className="relative z-10 border-b border-border/60">
        <Container className="flex h-16 items-center justify-between">
          <ShortlistLogo href="/" />
          <Button asChild variant="ghost" size="sm">
            <a href="/candidate/profile">Back to profile</a>
          </Button>
        </Container>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-12 sm:py-16">
        <Container className="w-full max-w-2xl space-y-8">
          <Suspense
            fallback={
              <div className="h-[400px] w-full max-w-md animate-pulse rounded-2xl border border-border bg-surface/60" />
            }
          >
            <SettingsContent />
          </Suspense>
        </Container>
      </main>
    </div>
  );
}

async function SettingsContent() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const hasProfile = await hasCandidateProfile();

  if (!hasProfile) {
    redirect("/candidate/onboarding");
  }

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Candidate settings"
        title="Manage your profile"
        description="Edit your technical profile details and preferences."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-8 hover:bg-surface-secondary/50 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/70">
          <Link href="/candidate/onboarding">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="w-16 h-16 rounded-xl bg-surface-secondary flex items-center justify-center text-accent">
                <span className="text-4xl">✏️</span>
              </div>
              <h3 className="text-lg font-semibold">Edit profile</h3>
              <p className="text-sm text-muted-foreground">
                Update your headline, summary, location, and preferences.
              </p>
              <span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-accent">
                Open editor <ArrowRight className="size-3.5" />
              </span>
            </div>
          </Link>
        </Card>

        <Card className="p-8 rounded-2xl border border-border bg-background">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="w-16 h-16 rounded-xl bg-border flex items-center justify-center text-muted-foreground">
              <span className="text-4xl">📊</span>
            </div>
            <h3 className="text-lg font-semibold">Profile visibility</h3>
            <p className="text-sm text-muted-foreground">
              Your profile is currently private. Public discovery will be
              available in a future milestone.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}