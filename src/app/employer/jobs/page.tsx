import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { getEmployerJobs } from "@/lib/job/actions";
import { isSupabaseConfigured } from "@/config/env";

export const metadata: Metadata = {
  title: "Job Listings · SHORTLIST",
  description: "Manage your company's job listings.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type EmployerJob = Awaited<ReturnType<typeof getEmployerJobs>>["jobs"][number];

const STATUSES = ["draft", "published", "paused", "closed", "archived"] as const;

function firstValue(
  params: Record<string, string | string[] | undefined>,
  key: string,
): string | undefined {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

export default function EmployerJobsPage({ searchParams }: { searchParams: SearchParams }) {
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
            <Link href="/employer/dashboard">Back to dashboard</Link>
          </Button>
        </Container>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-12 sm:py-16">
        <Container className="w-full max-w-7xl space-y-8">
          <SectionHeading
            eyebrow="Employer workspace"
            title="Job listings"
            description="Manage your company's job listings."
          />

          <Suspense
            fallback={
              <div className="h-[400px] w-full max-w-md animate-pulse rounded-2xl border border-border bg-surface/60" />
            }
          >
            <JobsContent searchParams={searchParams} />
          </Suspense>
        </Container>
      </main>
    </div>
  );
}

async function JobsContent({ searchParams }: { searchParams: SearchParams }) {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const params = await searchParams;
  const q = firstValue(params, "q")?.trim() ?? "";
  const status = STATUSES.find((value) => value === firstValue(params, "status"));
  const page = Math.max(
    1,
    Number.parseInt(firstValue(params, "page") ?? "1", 10) || 1,
  );
  const limit = 20;

  const jobsResult = await getEmployerJobs({
    search: q || undefined,
    status,
    limit,
    offset: (page - 1) * limit,
  });

  const totalPages = Math.max(1, Math.ceil(jobsResult.total / limit));

  const pageHref = (nextPage: number) => {
    const query = new URLSearchParams();
    if (q) query.set("q", q);
    if (status) query.set("status", status);
    if (nextPage > 1) query.set("page", String(nextPage));
    const search = query.toString();
    return search ? `/employer/jobs?${search}` : "/employer/jobs";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <Button asChild size="lg">
          <Link href="/employer/jobs/new">Create new job</Link>
        </Button>
      </div>

      {jobsResult.jobs.length === 0 && !q && !status ? (
        <div className="text-center py-16 rounded-2xl border border-border bg-background">
          <h3 className="text-lg font-semibold">No job listings yet</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Create your first job listing to start attracting technical talent.
          </p>
          <Button asChild variant="ghost" className="mt-4">
            <Link href="/employer/jobs/new">Create your first job listing</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <form
            method="get"
            className="flex flex-col sm:flex-row gap-4"
            action="/employer/jobs"
          >
            <div className="flex-1">
              <label htmlFor="search" className="sr-only">
                Search jobs
              </label>
              <Input
                id="search"
                name="q"
                defaultValue={q}
                placeholder="Search jobs..."
                className="w-full"
              />
            </div>
            <div className="sm:w-48">
              <label htmlFor="status" className="sr-only">
                Filter by status
              </label>
              <Select id="status" name="status" defaultValue={status ?? ""}>
                <option value="">All statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="paused">Paused</option>
                <option value="closed">Closed</option>
                <option value="archived">Archived</option>
              </Select>
            </div>
            <Button type="submit" variant="secondary">
              Filter
            </Button>
          </form>

          {jobsResult.jobs.length === 0 ? (
            <div className="text-center py-12 rounded-2xl border border-border bg-background">
              <h3 className="text-lg font-semibold">No jobs match your filters</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Try a different search term or status.
              </p>
              <Button asChild variant="ghost" className="mt-4">
                <Link href="/employer/jobs">Clear filters</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {jobsResult.jobs.map((job) => (
                <JobRow key={job.id} job={job} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              {page <= 1 ? (
                <Button variant="secondary" disabled>
                  Previous
                </Button>
              ) : (
                <Button asChild variant="secondary">
                  <Link href={pageHref(page - 1)}>Previous</Link>
                </Button>
              )}
              <span className="text-sm text-muted-foreground font-mono">
                Page {page} of {totalPages}
              </span>
              {page >= totalPages ? (
                <Button variant="secondary" disabled>
                  Next
                </Button>
              ) : (
                <Button asChild variant="secondary">
                  <Link href={pageHref(page + 1)}>Next</Link>
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function JobRow({ job }: { job: EmployerJob }) {
  const statusColors = {
    draft: "bg-muted-foreground/10 text-muted-foreground",
    published: "bg-success/10 text-success",
    paused: "bg-warning/10 text-warning",
    closed: "bg-muted-foreground/10 text-muted-foreground",
    archived: "bg-muted-foreground/10 text-muted-foreground",
  };

  return (
    <Link
      href={`/employer/jobs/${job.id}`}
      className="flex items-center gap-4 p-3 rounded-lg border border-border bg-background/50 hover:bg-background transition-colors"
    >
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{job.title}</p>
        <p className="text-sm text-muted-foreground truncate">
          {job.category?.name || "No category"}
        </p>
      </div>
      <span
        className={`px-2 py-1 rounded-full text-xs font-mono ${statusColors[job.status] || statusColors.draft}`}
      >
        {job.status}
      </span>
      <span className="text-sm text-muted-foreground font-mono w-24 text-right">
        {job.published_at
          ? new Date(job.published_at).toLocaleDateString()
          : job.updated_at
            ? new Date(job.updated_at).toLocaleDateString()
            : "—"}
      </span>
    </Link>
  );
}
