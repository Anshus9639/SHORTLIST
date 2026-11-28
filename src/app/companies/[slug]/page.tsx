import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getPublicCompanyBySlug } from "@/lib/organization/public";
import { isSupabaseConfigured } from "@/config/env";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `Company · SHORTLIST`,
    description: `View company profile for ${slug}`,
  };
}

export default function CompanyPage({ params }: Props) {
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
            <CompanyContent params={params} />
          </Suspense>
        </Container>
      </main>
    </div>
  );
}

async function CompanyContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const { company } = await getPublicCompanyBySlug(slug);

  if (!company) {
    redirect("/companies");
  }

  return (
    <div className="space-y-8">
      {/* Company header */}
      <Card className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-surface flex items-center justify-center text-accent shrink-0">
            {company.logo_url ? (
              <img src={company.logo_url} alt={company.name} className="w-full h-full rounded-lg object-cover" />
            ) : (
              <span className="text-4xl">🏢</span>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold">{company.name}</h2>
              {company.verification_status === "verified" && (
                <Badge variant="default" className="text-xs">Verified</Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {company.industry && `${company.industry} · `}
              {company.company_size && `${company.company_size} · `}
              {company.headquarters}
            </p>
            {company.website && (
              <a href={company.website} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-accent hover:underline">
                Website
              </a>
            )}
          </div>
        </div>
      </Card>

      {/* Company description */}
      {company.description && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">About</h2>
          <div className="prose prose-invert max-w-none">
            <p className="whitespace-pre-wrap">{company.description}</p>
          </div>
        </Card>
      )}

      {/* Company meta */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">Company details</h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          {company.industry && (
            <div>
              <dt className="text-xs font-mono text-muted-foreground uppercase">Industry</dt>
              <dd className="font-medium">{company.industry}</dd>
            </div>
          )}
          {company.company_size && (
            <div>
              <dt className="text-xs font-mono text-muted-foreground uppercase">Company size</dt>
              <dd className="font-medium">{company.company_size}</dd>
            </div>
          )}
          {company.headquarters && (
            <div>
              <dt className="text-xs font-mono text-muted-foreground uppercase">Headquarters</dt>
              <dd className="font-medium">{company.headquarters}</dd>
            </div>
          )}
          <div>
            <dt className="text-xs font-mono text-muted-foreground uppercase">Verification</dt>
            <dd className="font-medium">
              {company.verification_status === "verified" ? (
                <Badge variant="success" className="text-xs">Verified</Badge>
              ) : (
                <Badge variant="secondary" className="text-xs">Unverified</Badge>
              )}
            </dd>
          </div>
        </dl>
      </Card>

      {/* Published jobs */}
      {company.jobs && company.jobs.length > 0 && (
        <>
          <SectionHeading
            eyebrow="Open positions"
            title="Current job openings"
            description={`${company.jobs.length} role${company.jobs.length !== 1 ? "s" : ""} available`}
          />
          <div className="space-y-4">
            {company.jobs.map((job) => (
              <Link key={job.id} href={`/jobs/${job.slug}`} className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl border border-border bg-background/50 hover:bg-background transition-colors">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold group-hover:text-accent transition-colors">{job.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{job.summary || job.description.slice(0, 150)}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {job.category && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-mono text-accent/80 bg-accent/10">
                        {job.category.name}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-full text-xs font-mono text-muted-foreground bg-background border border-border">
                      {job.experience_level}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-mono text-muted-foreground bg-background border border-border">
                      {job.workplace_type}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-mono text-muted-foreground bg-background border border-border">
                      {job.employment_type.replace("_", " ")}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-muted-foreground">
                    {job.location_city && (
                      <span className="flex items-center gap-1">📍 {job.location_city}{job.location_region && `, ${job.location_region}`}</span>
                    )}
                    {job.show_compensation && job.compensation_min && job.compensation_max && (
                      <span className="font-mono text-accent">
                        {job.compensation_currency || "USD"} {job.compensation_min.toLocaleString()}–{job.compensation_max.toLocaleString()} / {job.compensation_period}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}