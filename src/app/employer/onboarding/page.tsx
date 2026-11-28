import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/config/env";
import { EmployerOnboardingForm } from "./form";

export const metadata: Metadata = {
  title: "Employer Onboarding · SHORTLIST",
  description: "Create your company profile on SHORTLIST.",
};

export default function EmployerOnboardingPage() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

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
        <Container className="w-full max-w-xl space-y-6">
          <SectionHeading
            eyebrow="Employer onboarding"
            title="Create your company profile"
            description="Set up your startup or company so you can recruit technical talent."
          />

          <EmployerOnboardingForm />
        </Container>
      </main>
    </div>
  );
}