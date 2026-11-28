import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/config/env";
import { CandidateOnboardingForm } from "./form";

export const metadata: Metadata = {
  title: "Candidate Onboarding · SHORTLIST",
  description: "Create your technical profile on SHORTLIST.",
};

export default function CandidateOnboardingPage() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  // Note: hasCandidateProfile check is done client-side in the form
  // to avoid blocking the initial render. The redirect happens after
  // form submission if profile already exists.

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
        <Container className="w-full max-w-2xl space-y-6">
          <SectionHeading
            eyebrow="Candidate onboarding"
            title="Create your technical profile"
            description="Fill in your details section by section. You can come back and edit anytime."
          />

          <CandidateOnboardingForm />
        </Container>
      </main>
    </div>
  );
}