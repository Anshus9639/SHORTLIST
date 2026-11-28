import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getOrganizationMemberships } from "@/lib/organization/actions";
import { getEmployerJobs } from "@/lib/job/actions";
import { isSupabaseConfigured } from "@/config/env";

export const metadata: Metadata = {
  title: "Employer Dashboard · SHORTLIST",
  description: "Manage your company's job listings and recruitment.",
};

export default function EmployerDashboardPage() {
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
        <Container className="w-full max-w-5xl space-y-8">
          <Suspense
            fallback={
              <div className="h-[400px] w-full max-w-md animate-pulse rounded-2xl border border-border bg-surface/60" />
            }
          >
            <DashboardContent />
          </Suspense>
        </Container>
      </main>
    </div>
  );
}

async function DashboardContent() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const [memberships, jobsResult] = await Promise.all([
    getOrganizationMemberships(),
    getEmployerJobs({ limit: 5 }),
  ]);

  const hasOrgMembership = memberships.length > 0;

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Employer workspace"
        title="Dashboard"
        description="Manage your company's job listings and recruitment activity."
      />

      {!hasOrgMembership && (
        <Card className="p-6 rounded-2xl border border-border bg-background">
          <h3 className="text-lg font-semibold">No company profile yet</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Create a company profile to start posting jobs and recruiting talent.
          </p>
          <div className="mt-4">
            <Button asChild variant="ghost">
              <Link href="/employer/onboarding">Create company profile</Link>
            </Button>
          </div>
        </Card>
      )}

      {hasOrgMembership && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total Jobs" value={jobsResult.total.toString()} />
            <StatCard title="Published" value={jobsResult.jobs.filter(j => j.status === "published").length.toString()} variant="success" />
            <StatCard title="Drafts" value={jobsResult.jobs.filter(j => j.status === "draft").length.toString()} variant="secondary" />
            <StatCard title="Paused" value={jobsResult.jobs.filter(j => j.status === "paused").length.toString()} variant="warning" />
          </div>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <SectionHeading eyebrow="Recent activity" title="Recent job listings" />
              <Button asChild variant="ghost" size="sm">
                <Link href="/employer/jobs">View all</Link>
              </Button>
            </div>

            {jobsResult.jobs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No job listings yet.</p>
                <Button asChild variant="ghost" className="mt-2">
                  <Link href="/employer/jobs/new">
                    Create your first job listing
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {jobsResult.jobs.slice(0, 5).map((job) => (
                  <JobRow key={job.id} job={job} />
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

function StatCard({ title, value, variant = "default" }: { title: string; value: string; variant?: "default" | "success" | "warning" | "secondary" }) {
  const variantStyles = {
    default: "border-border bg-background",
    success: "border-success/30 bg-success/5",
    warning: "border-warning/30 bg-warning/5",
    secondary: "border-muted-foreground/30 bg-muted-foreground/5",
  };

  return (
    <Card className={`p-4 ${variantStyles[variant]}`}>
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{title}</p>
      <p className="mt-1 text-3xl font-semibold tracking-tight">{value}</p>
    </Card>
  );
}

type EmployerJob = Awaited<ReturnType<typeof getEmployerJobs>>["jobs"][number];

function JobRow({ job }: { job: EmployerJob }) {
  const statusColors = {
    draft: "bg-muted-foreground/10 text-muted-foreground",
    published: "bg-success/10 text-success",
    paused: "bg-warning/10 text-warning",
    closed: "bg-muted-foreground/10 text-muted-foreground",
    archived: "bg-muted-foreground/10 text-muted-foreground",
  };

  const statusLabels = {
    draft: "Draft",
    published: "Published",
    paused: "Paused",
    closed: "Closed",
    archived: "Archived",
  };

  return (
    <div className="flex items-center gap-4 p-3 rounded-lg border border-border bg-background/50">
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{job.title}</p>
        <p className="text-sm text-muted-foreground truncate">{job.category?.name || "No category"}</p>
      </div>
      <span className={`px-2 py-1 rounded-full text-xs font-mono ${statusColors[job.status as keyof typeof statusColors] || statusColors.draft}`}>
        {statusLabels[job.status as keyof typeof statusLabels] || job.status}
      </span>
      <span className="text-sm text-muted-foreground font-mono">
        {job.published_at ? new Date(job.published_at).toLocaleDateString() : job.updated_at ? new Date(job.updated_at).toLocaleDateString() : "—"}
      </span>
      <Link
        href={`/employer/jobs/${job.id}`}
        className="text-sm font-semibold text-accent hover:underline"
      >
        View
      </Link>
    </div>
  );
}