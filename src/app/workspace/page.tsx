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
import { getOrganizationMemberships } from "@/lib/organization/actions";
import { isSupabaseConfigured } from "@/config/env";

export const metadata: Metadata = {
  title: "Workspace · SHORTLIST",
  description: "Choose your working context on SHORTLIST.",
};

export default function WorkspacePage() {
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
            <a href="/account">Back to account</a>
          </Button>
        </Container>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-12 sm:py-16">
        <Container className="w-full max-w-3xl space-y-8">
          <Suspense
            fallback={
              <div className="h-[400px] w-full max-w-md animate-pulse rounded-2xl border border-border bg-surface/60" />
            }
          >
            <WorkspaceContent />
          </Suspense>
        </Container>
      </main>
    </div>
  );
}

async function WorkspaceContent() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const [hasProfile, memberships] = await Promise.all([
    hasCandidateProfile(),
    getOrganizationMemberships(),
  ]);

  const hasCandidate = hasProfile;
  const hasEmployer = memberships.length > 0;

  // If neither context exists, redirect to onboarding
  if (!hasCandidate && !hasEmployer) {
    redirect("/onboarding");
  }

  // If only one context, redirect directly to it
  if (hasCandidate && !hasEmployer) {
    redirect("/candidate/profile");
  }
  if (!hasCandidate && hasEmployer) {
    redirect("/employer/company");
  }

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Workspace"
        title="Choose your context"
        description="You have both candidate and employer contexts. Select where you'd like to work today."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-8 hover:bg-surface-secondary/50 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/70">
          <Link href="/candidate/profile">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="w-16 h-16 rounded-xl bg-surface-secondary flex items-center justify-center text-accent">
                <span className="text-4xl">👤</span>
              </div>
              <h3 className="text-lg font-semibold">Candidate profile</h3>
              <p className="text-sm text-muted-foreground">
                Manage your technical profile, skills, and projects.
              </p>
              <span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-accent">
                Open candidate workspace <ArrowRight className="size-3.5" />
              </span>
            </div>
          </Link>
        </Card>

        <Card className="p-8 hover:bg-surface-secondary/50 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/70">
          <Link href="/employer/company">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="w-16 h-16 rounded-xl bg-surface-secondary flex items-center justify-center text-accent">
                <span className="text-4xl">🏢</span>
              </div>
              <h3 className="text-lg font-semibold">Employer workspace</h3>
              <p className="text-sm text-muted-foreground">
                Manage your company and organization memberships.
              </p>
              <span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-accent">
                Open employer workspace <ArrowRight className="size-3.5" />
              </span>
            </div>
          </Link>
        </Card>
      </div>
    </div>
  );
}