import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Container } from "@/components/shared/container";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getJobForEmployer } from "@/lib/job/actions";
import { isSupabaseConfigured } from "@/config/env";

import { JobLifecycleActions } from "./JobLifecycleActions";

interface Props {
  params: Promise<{ jobId: string }>;
}

export const metadata: Metadata = {
  title: "Job Details · SHORTLIST",
  description: "View and manage your job listing.",
};

const statusLabels = {
  draft: "Draft",
  published: "Published",
  paused: "Paused",
  closed: "Closed",
  archived: "Archived",
} as const;

const statusVariants = {
  draft: "secondary",
  published: "success",
  paused: "outline",
  closed: "secondary",
  archived: "secondary",
} as const;

export default function EmployerJobDetailPage({ params }: Props) {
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
        <Container className="w-full max-w-3xl space-y-8">
          <Suspense
            fallback={
              <div className="h-[400px] w-full max-w-md animate-pulse rounded-2xl border border-border bg-surface/60" />
            }
          >
            <JobDetailContent params={params} />
          </Suspense>
        </Container>
      </main>
    </div>
  );
}

async function JobDetailContent({ params }: Props) {
  const { jobId } = await params;

  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const { job, skills, role } = await getJobForEmployer(jobId);

  if (!job) {
    return (
      <Card className="p-8 text-center">
        <h3 className="text-lg font-semibold">Job not found</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          This listing does not exist, or your account does not have access to it.
        </p>
        <Button asChild variant="ghost" className="mt-4">
          <Link href="/employer/jobs">Back to listings</Link>
        </Button>
      </Card>
    );
  }

  const canManage = role === "owner" || role === "recruiter";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant={statusVariants[job.status]}>
              {statusLabels[job.status]}
            </Badge>
            {job.category && (
              <Badge variant="secondary" className="font-mono text-xs">
                {job.category.name}
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{job.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Updated {new Date(job.updated_at).toLocaleDateString()}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {job.status === "draft" && canManage && (
            <Button asChild variant="secondary">
              <Link href={`/employer/jobs/${job.id}/edit`}>Edit draft</Link>
            </Button>
          )}
          {job.status === "published" && (
            <Button asChild variant="secondary">
              <Link href={`/jobs/${job.slug}`} target="_blank">
                View public page
              </Link>
            </Button>
          )}
        </div>
      </div>

      <Card className="p-6">
        <h2 className="text-sm font-mono uppercase tracking-wider text-muted-foreground">
          Lifecycle
        </h2>
        <div className="mt-4">
          <JobLifecycleActions
            jobId={job.id}
            status={job.status}
            canManage={canManage}
          />
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">Overview</h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-mono text-muted-foreground uppercase">Employment type</dt>
            <dd className="font-medium">{job.employment_type.replace("_", " ")}</dd>
          </div>
          <div>
            <dt className="text-xs font-mono text-muted-foreground uppercase">Workplace type</dt>
            <dd className="font-medium">{job.workplace_type}</dd>
          </div>
          <div>
            <dt className="text-xs font-mono text-muted-foreground uppercase">Experience level</dt>
            <dd className="font-medium">{job.experience_level}</dd>
          </div>
          <div>
            <dt className="text-xs font-mono text-muted-foreground uppercase">Openings</dt>
            <dd className="font-medium">{job.openings}</dd>
          </div>
          <div>
            <dt className="text-xs font-mono text-muted-foreground uppercase">Location</dt>
            <dd className="font-medium">
              {[job.location_city, job.location_region, job.country_code]
                .filter(Boolean)
                .join(", ") || "Not specified"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-mono text-muted-foreground uppercase">Application deadline</dt>
            <dd className="font-medium">
              {job.application_deadline
                ? new Date(job.application_deadline).toLocaleDateString()
                : "No deadline"}
            </dd>
          </div>
        </dl>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">Description</h2>
        <p className="whitespace-pre-wrap text-sm">{job.description}</p>
      </Card>

      {job.responsibilities.length > 0 && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Key responsibilities</h2>
          <ul className="space-y-2">
            {job.responsibilities.map((responsibility, index) => (
              <li key={index} className="flex gap-2 text-sm">
                <span className="font-mono text-[10px] text-accent">▸</span>
                <span>{responsibility}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {job.qualifications.length > 0 && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Required qualifications</h2>
          <ul className="space-y-2">
            {job.qualifications.map((qualification, index) => (
              <li key={index} className="flex gap-2 text-sm">
                <span className="font-mono text-[10px] text-accent">▸</span>
                <span>{qualification}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">Technical skills</h2>
        {skills.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No skills have been added to this listing yet.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <Badge
                key={skill.id}
                variant={skill.requirement_type === "required" ? "default" : "secondary"}
                className="font-mono text-xs"
              >
                {skill.skill_name}
              </Badge>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
