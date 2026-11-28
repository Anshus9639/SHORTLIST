import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { JobCard } from "@/components/marketplace/JobCard";
import { JobFilters } from "@/components/marketplace/JobFilters";
import { getPublishedJobs } from "@/lib/job/actions";
import { getActiveJobCategories } from "@/lib/job/categories";
import { isSupabaseConfigured } from "@/config/env";

export const metadata: Metadata = {
  title: "Technical Jobs · SHORTLIST",
  description: "Discover technical job opportunities at startups and tech companies.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const EXPERIENCE_LEVELS = ["fresher", "entry", "junior", "mid", "senior", "lead"] as const;
const WORKPLACE_TYPES = ["remote", "hybrid", "onsite"] as const;
const EMPLOYMENT_TYPES = ["full_time", "part_time", "contract", "internship", "freelance"] as const;
const SORT_OPTIONS = ["recent", "compensation_desc", "compensation_asc"] as const;

function firstValue(
  params: Record<string, string | string[] | undefined>,
  key: string,
): string | undefined {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

export default function JobsPage({ searchParams }: { searchParams: SearchParams }) {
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
            <Link href="/account">Back to account</Link>
          </Button>
        </Container>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-12 sm:py-16">
        <Container className="w-full max-w-7xl space-y-8">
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
  const categories = await getActiveJobCategories();

  const q = firstValue(params, "q")?.trim() ?? "";
  const categorySlug = firstValue(params, "category");
  const experience = EXPERIENCE_LEVELS.find(
    (value) => value === firstValue(params, "experience"),
  );
  const workplace = WORKPLACE_TYPES.find(
    (value) => value === firstValue(params, "workplace"),
  );
  const employment = EMPLOYMENT_TYPES.find(
    (value) => value === firstValue(params, "employment"),
  );
  const sort =
    SORT_OPTIONS.find((value) => value === firstValue(params, "sort")) ?? "recent";
  const page = Math.max(
    1,
    Number.parseInt(firstValue(params, "page") ?? "1", 10) || 1,
  );
  const limit = 12;

  const categoryId = categorySlug
    ? categories.find((category) => category.slug === categorySlug)?.id
    : undefined;

  const { jobs, total } = await getPublishedJobs({
    search: q || undefined,
    category_id: categoryId,
    experience_level: experience,
    workplace_type: workplace,
    employment_type: employment,
    sort,
    limit,
    offset: (page - 1) * limit,
  });

  const filterParams: Record<string, string> = {};
  if (q) filterParams.q = q;
  if (categorySlug) filterParams.category = categorySlug;
  if (experience) filterParams.experience = experience;
  if (workplace) filterParams.workplace = workplace;
  if (employment) filterParams.employment = employment;
  if (sort !== "recent") filterParams.sort = sort;

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const pageHref = (nextPage: number) => {
    const query = new URLSearchParams(filterParams);
    if (nextPage > 1) query.set("page", String(nextPage));
    const search = query.toString();
    return search ? `/jobs?${search}` : "/jobs";
  };

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Technical jobs"
        title="Find your next opportunity"
        description="Browse technical roles from startups and companies building the future."
      />

      <Card className="p-4 sm:p-6">
        <JobFilters categories={categories} initialParams={filterParams} />
      </Card>

      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          {total === 0
            ? "No roles match your filters."
            : `${total} role${total === 1 ? "" : "s"} found`}
        </p>
        {totalPages > 1 && (
          <p className="text-sm text-muted-foreground font-mono">
            Page {page} of {totalPages}
          </p>
        )}
      </div>

      {jobs.length === 0 ? (
        <div className="text-center py-16 rounded-2xl border border-border bg-background">
          <h3 className="text-lg font-semibold">No jobs found</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Try adjusting your filters or search terms.
          </p>
          <Button asChild variant="ghost" className="mt-4">
            <Link href="/jobs">Clear all filters</Link>
          </Button>
        </div>
      ) : (
        <div>
          <div className="space-y-4">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-6">
              {page <= 1 ? (
                <Button variant="secondary" disabled>
                  Previous
                </Button>
              ) : (
                <Button asChild variant="secondary">
                  <Link href={pageHref(page - 1)}>Previous</Link>
                </Button>
              )}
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
