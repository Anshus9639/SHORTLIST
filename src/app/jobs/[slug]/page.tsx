import * as React from "react";
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Container } from "@/components/shared/container";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getPublishedJobBySlug } from "@/lib/job/actions";
import { isSupabaseConfigured } from "@/config/env";
import { saveJob, unsaveJob, isJobSaved } from "@/lib/job/saved";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `Job · SHORTLIST`,
    description: `View job details for ${slug}`,
  };
}

export default function JobDetailPage({ params }: Props) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />

      <header className="relative z-10 border-b border-border/60">
        <Container className="flex h-16 items-center justify-between">
          <ShortlistLogo href="/" />
        </Container>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-12 sm:py-16">
        <Container className="w-full max-w-4xl space-y-8">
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

async function JobDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const { job } = await getPublishedJobBySlug(slug);

  if (!job) {
    redirect("/jobs");
  }

  const saved = await isJobSaved(job.id);

  return (
    <div className="space-y-8">
      {/* Company header */}
      {job.organization && (
        <Card className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-surface flex items-center justify-center text-accent shrink-0">
              {job.organization.logo_url ? (
                <img src={job.organization.logo_url} alt={job.organization.name} className="w-full h-full rounded-lg object-cover" />
              ) : (
                <span className="text-4xl">🏢</span>
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold">{job.organization.name}</h2>
                {job.organization.verification_status === "verified" && (
                  <Badge variant="default" className="text-xs">Verified</Badge>
                )}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {job.organization.industry && `${job.organization.industry} · `}
                {job.organization.company_size && `${job.organization.company_size} · `}
                {job.organization.headquarters}
              </p>
              {job.organization.website && (
                <a href={job.organization.website} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-accent hover:underline">
                  Website
                </a>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Job title and meta */}
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {job.category && (
            <Badge variant="default" className="text-xs font-mono text-accent bg-accent/10">
              {job.category.name}
            </Badge>
          )}
          <Badge variant="secondary" className="text-xs font-mono">{job.experience_level}</Badge>
          <Badge variant="secondary" className="text-xs font-mono">{job.workplace_type}</Badge>
          <Badge variant="secondary" className="text-xs font-mono">{job.employment_type.replace("_", " ")}</Badge>
          {job.status === "published" && (
            <Badge variant="success" className="text-xs font-mono">Published</Badge>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">{job.title}</h1>

        <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-muted-foreground">
          {job.organization && (
            <Link href={`/companies/${job.organization.slug}`} className="flex items-center gap-1 hover:text-foreground transition-colors">
              <span className="font-mono text-[10px]">🏢</span>
              {job.organization.name}
            </Link>
          )}
          {job.location_city && (
            <span className="flex items-center gap-1">
              <span className="font-mono text-[10px]">📍</span>
              {job.location_city}{job.location_region && `, ${job.location_region}`}
            </span>
          )}
          {job.show_compensation && job.compensation_min && job.compensation_max && (
            <span className="font-mono text-accent">
              {job.compensation_currency || "USD"} {job.compensation_min.toLocaleString()}–{job.compensation_max.toLocaleString()} / {job.compensation_period}
            </span>
          )}
          <span className="font-mono">
            {job.employment_type.replace("_", " ")}
          </span>
        </div>

        {/* Save job button */}
        <SaveJobButton jobId={job.id} initialSaved={saved} />
      </div>

      {/* Job description */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">About this role</h2>
        <div className="prose prose-invert max-w-none">
          <p className="whitespace-pre-wrap">{job.description}</p>
        </div>
      </Card>

      {/* Responsibilities */}
      {job.responsibilities && job.responsibilities.length > 0 && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Key responsibilities</h2>
          <ul className="space-y-2">
            {job.responsibilities.map((resp, i) => (
              <li key={i} className="flex gap-2 text-sm">
                <span className="font-mono text-[10px] text-accent">▸</span>
                <span>{resp}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Qualifications */}
      {job.qualifications && job.qualifications.length > 0 && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Required qualifications</h2>
          <ul className="space-y-2">
            {job.qualifications.map((qual, i) => (
              <li key={i} className="flex gap-2 text-sm">
                <span className="font-mono text-[10px] text-accent">▸</span>
                <span>{qual}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Technical skills */}
      {job.skills && job.skills.length > 0 && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Technical skills</h2>
          <div className="flex flex-wrap gap-2">
            {job.skills.map((skill) => (
              <Badge key={skill.id} variant={skill.requirement_type === "required" ? "default" : "secondary"} className="text-xs font-mono">
                {skill.skill_name} {skill.requirement_type === "required" && "(required)"}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      {/* Job meta */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">Job details</h2>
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
          {job.min_experience_years !== null && (
            <div>
              <dt className="text-xs font-mono text-muted-foreground uppercase">Min experience</dt>
              <dd className="font-medium">{job.min_experience_years} years</dd>
            </div>
          )}
          {job.max_experience_years !== null && (
            <div>
              <dt className="text-xs font-mono text-muted-foreground uppercase">Max experience</dt>
              <dd className="font-medium">{job.max_experience_years} years</dd>
            </div>
          )}
          <div>
            <dt className="text-xs font-mono text-muted-foreground uppercase">Openings</dt>
            <dd className="font-medium">{job.openings}</dd>
          </div>
          {job.application_deadline && (
            <div>
              <dt className="text-xs font-mono text-muted-foreground uppercase">Application deadline</dt>
              <dd className="font-medium">{new Date(job.application_deadline).toLocaleDateString()}</dd>
            </div>
          )}
          {job.published_at && (
            <div>
              <dt className="text-xs font-mono text-muted-foreground uppercase">Published</dt>
              <dd className="font-medium">{new Date(job.published_at).toLocaleDateString()}</dd>
            </div>
          )}
        </dl>
      </Card>

      {/* Save job CTA for unauthenticated */}
      <div className="text-center py-8 rounded-2xl border border-border bg-background">
        <p className="text-sm text-muted-foreground">
          Create a candidate profile to save jobs and get personalized recommendations.
        </p>
        <Link href="/onboarding" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline">
          Create profile
        </Link>
      </div>
    </div>
  );
}

function SaveJobButton({ jobId, initialSaved }: { jobId: string; initialSaved: boolean }) {
  const [saved, setSaved] = React.useState(initialSaved);
  const [loading, setLoading] = React.useState(false);

  const handleClick = async () => {
    if (loading) return;
    setLoading(true);
    try {
      if (saved) {
        const result = await unsaveJob(jobId);
        if (result.success) setSaved(false);
      } else {
        const result = await saveJob(jobId);
        if (result.success) setSaved(true);
      }
    } catch {
      // Error handled in action
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${saved ? "bg-accent text-background" : "border-border bg-background hover:bg-surface"}`}
    >
      <span className="font-mono text-[10px]">★</span>
      {saved ? "Saved" : "Save job"}
      {loading && <span className="animate-spin">⟳</span>}
    </button>
  );
}