import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { getPublicCompanies } from "@/lib/organization/public";
import { isSupabaseConfigured } from "@/config/env";

type Company = Awaited<ReturnType<typeof getPublicCompanies>>["companies"][number];

export const metadata: Metadata = {
  title: "Companies · SHORTLIST",
  description: "Discover companies hiring technical talent.",
};

export default function CompaniesPage() {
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
        <Container className="w-full max-w-5xl space-y-8">
          <Suspense
            fallback={
              <div className="h-[400px] w-full max-w-md animate-pulse rounded-2xl border border-border bg-surface/60" />
            }
          >
            <CompaniesContent />
          </Suspense>
        </Container>
      </main>
    </div>
  );
}

async function CompaniesContent() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const { companies } = await getPublicCompanies();

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Companies"
        title="Companies hiring on SHORTLIST"
        description="Explore startups and tech companies building the future."
      />

      {companies.length === 0 ? (
        <div className="text-center py-16 rounded-2xl border border-border bg-background">
          <h3 className="text-lg font-semibold">No companies yet</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Companies with published job listings will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {companies.map((company) => (
            <CompanyCard key={company.id} company={company} />
          ))}
        </div>
      )}
    </div>
  );
}

function CompanyCard({ company }: { company: Company }) {
  return (
    <Link href={`/companies/${company.slug}`} className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl border border-border bg-background/50 hover:bg-background transition-colors group">
      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-surface flex items-center justify-center text-accent shrink-0">
        {company.logo_url ? (
          <img src={company.logo_url} alt={company.name} className="w-full h-full rounded-lg object-cover" />
        ) : (
          <span className="text-4xl">🏢</span>
        )}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold group-hover:text-accent transition-colors">{company.name}</h3>
          {company.verification_status === "verified" && (
            <span className="px-2 py-0.5 rounded-full text-xs font-mono text-success bg-success/10">Verified</span>
          )}
        </div>
        <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
          {company.description || "No description provided."}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          {company.industry && <span className="flex items-center gap-1">🏭 {company.industry}</span>}
          {company.company_size && <span className="flex items-center gap-1">👥 {company.company_size}</span>}
          {company.headquarters && <span className="flex items-center gap-1">📍 {company.headquarters}</span>}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <span className="px-2 py-1 rounded-full text-xs font-mono text-success bg-success/10 border border-success/30">
            {company.job_count} open role{company.job_count !== 1 ? "s" : ""}
          </span>
        </div>
      </div>
      <div className="sm:w-32 shrink-0 flex items-center justify-end">
        <span className="text-xs font-semibold text-accent group-hover:underline">View company →</span>
      </div>
    </Link>
  );
}