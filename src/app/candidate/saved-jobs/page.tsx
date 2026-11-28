import * as React from "react";
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getSavedJobs, unsaveJob } from "@/lib/job/saved";
import { isSupabaseConfigured } from "@/config/env";

type SavedJob = Awaited<ReturnType<typeof getSavedJobs>>["savedJobs"][number];

export const metadata: Metadata = {
  title: "Saved Jobs · SHORTLIST",
  description: "Your saved job listings.",
};

export default function SavedJobsPage() {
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
            <SavedJobsContent />
          </Suspense>
        </Container>
      </main>
    </div>
  );
}

async function SavedJobsContent() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const { savedJobs } = await getSavedJobs();

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Saved jobs"
        title="Your saved opportunities"
        description="Jobs you've saved for later review."
      />

      {savedJobs.length === 0 ? (
        <Card className="p-8 rounded-2xl border border-border bg-background text-center">
          <h3 className="text-lg font-semibold">No saved jobs yet</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Save jobs you&apos;re interested in to find them here later.
          </p>
          <Button asChild variant="ghost" className="mt-4">
            <Link href="/jobs">Browse jobs</Link>
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {savedJobs.map((saved) => (
            <SavedJobCard key={saved.id} saved={saved} />
          ))}
        </div>
      )}
    </div>
  );
}

function SavedJobCard({ saved }: { saved: SavedJob }) {
  const job = saved.job;
  const [removing, setRemoving] = React.useState(false);

  const handleRemove = async () => {
    setRemoving(true);
    await unsaveJob(job.id);
    // In a real app, you'd refresh the list or use optimistic updates
    window.location.reload();
  };

  const isExpired = job.application_deadline && new Date(job.application_deadline) < new Date();

  return (
    <Card className="p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="w-12 h-12 rounded-xl bg-surface flex items-center justify-center text-accent shrink-0">
          {job.organization?.logo_url ? (
            <img src={job.organization.logo_url} alt={job.organization.name} className="w-full h-full rounded-lg object-cover" />
          ) : (
            <span className="text-2xl">🏢</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-semibold truncate">{job.title}</h3>
              <p className="text-sm text-muted-foreground">
                {job.organization?.name || "Company"}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {job.status === "published" && !isExpired && (
                <Badge variant="success" className="text-xs font-mono">Active</Badge>
              )}
              {isExpired && (
                <Badge variant="secondary" className="text-xs font-mono">Expired</Badge>
              )}
              <button
                onClick={handleRemove}
                disabled={removing}
                className="p-2 text-muted-foreground hover:text-error hover:bg-error/10 rounded-lg transition-colors"
                aria-label="Remove saved job"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v12m-6 0h12m-6 0h12" />
                </svg>
              </button>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            {job.category && (
              <Badge variant="default" className="text-xs font-mono text-accent/80 bg-accent/10">
                {job.category.name}
              </Badge>
            )}
            <Badge variant="secondary" className="text-xs font-mono">{job.experience_level}</Badge>
            <Badge variant="secondary" className="text-xs font-mono">{job.workplace_type}</Badge>
            <Badge variant="secondary" className="text-xs font-mono">{job.employment_type.replace("_", " ")}</Badge>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            {job.location_city && (
              <span className="flex items-center gap-1">📍 {job.location_city}{job.location_region && `, ${job.location_region}`}</span>
            )}
            {job.show_compensation && job.compensation_min && job.compensation_max && (
              <span className="font-mono text-accent">
                {job.compensation_currency || "USD"} {job.compensation_min.toLocaleString()}–{job.compensation_max.toLocaleString()} / {job.compensation_period}
              </span>
            )}
            {job.application_deadline && (
              <span className={new Date(job.application_deadline) < new Date() ? "text-error" : "text-warning"}>
                Deadline: {new Date(job.application_deadline).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}