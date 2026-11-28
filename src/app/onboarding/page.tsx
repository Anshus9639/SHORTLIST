import * as React from "react";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata = {
  title: "Onboarding · SHORTLIST",
  description: "Set up your profile or company on SHORTLIST.",
};

export default function OnboardingPage() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-72 w-[640px] -translate-x-1/2 rounded-full bg-accent/[0.05] blur-3xl"
      />

      <header className="relative z-10 border-b border-border/60">
        <Container className="flex h-16 items-center justify-between">
          <ShortlistLogo href="/" />
        </Container>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-12 sm:py-16">
        <Container className="w-full max-w-3xl space-y-8">
          <SectionHeading
            eyebrow="Welcome to SHORTLIST"
            title="What brings you here?"
            description="Tell us how you'll use SHORTLIST. You can add both candidate and employer contexts at any time."
          />

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="flex flex-col items-center gap-4 p-8 hover:bg-surface-secondary/50 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/70">
              <div className="w-12 h-12 rounded-xl bg-surface-secondary flex items-center justify-center text-accent">
                <span className="text-2xl">👤</span>
              </div>
              <h3 className="text-lg font-semibold">I&apos;m looking for technical opportunities</h3>
              <p className="mt-2 text-sm text-muted-foreground text-center">
                Create your technical profile, showcase your skills and projects,
                and prepare to discover engineering opportunities.
              </p>
              <Button
                asChild
                className="mt-4 w-full"
                variant="default"
              >
                <a href="/candidate/onboarding">Create candidate profile</a>
              </Button>
            </Card>

            <Card className="flex flex-col items-center gap-4 p-8 hover:bg-surface-secondary/50 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/70">
              <div className="w-12 h-12 rounded-xl bg-surface-secondary flex items-center justify-center text-accent">
                <span className="text-2xl">🏢</span>
              </div>
              <h3 className="text-lg font-semibold">I&apos;m hiring technical talent</h3>
              <p className="mt-2 text-sm text-muted-foreground text-center">
                Set up your startup or company profile and prepare to recruit engineers.
              </p>
              <Button
                asChild
                className="mt-4 w-full"
                variant="default"
              >
                <a href="/employer/onboarding">Create company profile</a>
              </Button>
            </Card>
          </div>

          <div className="mt-8 flex items-center justify-between text-xs text-muted-foreground">
            <p>
              Already have a profile or company?{" "}
              <a href="/workspace" className="underline underline-offset-4">
                Open workspace
              </a>
            </p>
          </div>
        </Container>
      </main>

      <footer className="relative z-10 py-6 text-center text-xs text-muted-foreground">
        <p>
          Technical hiring only.
          <span aria-hidden="true" className="px-2 text-border">/</span>
          SHORTLIST
        </p>
      </footer>
    </div>
  );
}