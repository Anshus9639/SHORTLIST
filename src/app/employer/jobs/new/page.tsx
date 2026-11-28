import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Button } from "@/components/ui/button";
import { JobForm } from "@/components/employer/JobForm";

export const metadata: Metadata = {
  title: "New Job Listing · SHORTLIST",
  description: "Create a new technical job listing for your company.",
};

export default function CreateJobPage() {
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
            <Link href="/employer/jobs">Back to listings</Link>
          </Button>
        </Container>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-12 sm:py-16">
        <Container className="w-full max-w-3xl space-y-6">
          <SectionHeading
            eyebrow="Create job"
            title="New job listing"
            description="Fill in the details below to create a new job listing. You can save as a draft and publish later."
          />

          <JobForm mode="create" />
        </Container>
      </main>
    </div>
  );
}
