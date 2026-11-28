import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { JobForm } from "@/components/employer/JobForm";
import { getJobForEmployer } from "@/lib/job/actions";
import type { JobValues } from "@/lib/validation/job";
import { isSupabaseConfigured } from "@/config/env";

interface Props {
  params: Promise<{ jobId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return {
    title: "Edit Job · SHORTLIST",
    description: `Edit job listing ${jobId}`,
  };
}

export default function EditJobPage({ params }: Props) {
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
            eyebrow="Edit job"
            title="Edit job listing"
            description="Make changes to your job listing."
          />

          <Suspense
            fallback={
              <div className="h-[400px] w-full max-w-md animate-pulse rounded-2xl border border-border bg-surface/60" />
            }
          >
            <EditJobContent params={params} />
          </Suspense>
        </Container>
      </main>
    </div>
  );
}

async function EditJobContent({ params }: Props) {
  const { jobId } = await params;

  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const { job, role } = await getJobForEmployer(jobId);

  if (!job || (role !== "owner" && role !== "recruiter")) {
    return (
      <Card className="p-8 text-center">
        <h3 className="text-lg font-semibold">Job not found</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          This listing does not exist, or your role cannot edit it.
        </p>
        <Button asChild variant="ghost" className="mt-4">
          <Link href="/employer/jobs">Back to listings</Link>
        </Button>
      </Card>
    );
  }

  if (job.status === "closed" || job.status === "archived") {
    return (
      <Card className="p-8 text-center">
        <h3 className="text-lg font-semibold">
          This listing can no longer be edited
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Closed and archived listings are read-only. Reopen a paused listing or
          create a new one.
        </p>
        <Button asChild variant="ghost" className="mt-4">
          <Link href={`/employer/jobs/${job.id}`}>View listing</Link>
        </Button>
      </Card>
    );
  }

  const initialValues: JobValues = {
    organization_id: job.organization_id,
    category_id: job.category_id,
    title: job.title,
    slug: job.slug,
    summary: job.summary ?? undefined,
    description: job.description,
    responsibilities: job.responsibilities,
    qualifications: job.qualifications,
    employment_type: job.employment_type,
    workplace_type: job.workplace_type,
    experience_level: job.experience_level,
    min_experience_years: job.min_experience_years ?? undefined,
    max_experience_years: job.max_experience_years ?? undefined,
    location_city: job.location_city ?? undefined,
    location_region: job.location_region ?? undefined,
    country_code: job.country_code ?? undefined,
    remote_scope: job.remote_scope ?? "worldwide",
    eligible_country_codes: job.eligible_country_codes,
    compensation_min: job.compensation_min ?? undefined,
    compensation_max: job.compensation_max ?? undefined,
    compensation_currency: job.compensation_currency ?? undefined,
    compensation_period: job.compensation_period ?? undefined,
    show_compensation: job.show_compensation,
    openings: job.openings,
    application_deadline: job.application_deadline ?? undefined,
    status: job.status,
  };

  return <JobForm mode="edit" jobId={job.id} initialValues={initialValues} />;
}
