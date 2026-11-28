import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getOrganizationMemberships, isOrganizationOwner } from "@/lib/organization/actions";
import { isSupabaseConfigured } from "@/config/env";

type OrganizationMembershipWithOrg = {
  id: string;
  organization_id: string;
  user_id: string;
  role: string;
  status: string;
  created_at: string;
  organizations: Array<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    industry: string | null;
    company_size: string | null;
    headquarters: string | null;
    website: string | null;
    verification_status: string;
  }> | null;
};

export const metadata: Metadata = {
  title: "Company Profile · SHORTLIST",
  description: "Your company profile on SHORTLIST.",
};

export default function EmployerCompanyPage() {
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
            <CompanyContent />
          </Suspense>
        </Container>
      </main>
    </div>
  );
}

async function CompanyContent() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const memberships = await getOrganizationMemberships();

  if (memberships.length === 0) {
    redirect("/employer/onboarding");
  }

  // Use the first organization for now
  const membership = memberships[0] as OrganizationMembershipWithOrg;
  const org = membership.organizations?.[0];

  const isOwner = await isOrganizationOwner(membership.organization_id);

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Company profile"
        title={org?.name || "Your company"}
        description={org?.description || "No description added yet."}
      />

      <Card className="p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="w-16 h-16 rounded-full bg-surface-secondary flex items-center justify-center text-accent">
            <span className="text-4xl">🏢</span>
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold">{org?.name || "Company"}</h2>
            <p className="text-sm text-muted-foreground">
              {org?.industry || ""} · {org?.company_size || ""} · {org?.headquarters || ""}
            </p>
            {org?.website && (
              <p className="text-sm text-muted-foreground">
                <a href={org.website} className="text-accent hover:underline underline-offset-4">
                  {org.website}
                </a>
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Badge variant="default">{membership.role}</Badge>
            <Badge
              variant={
                org?.verification_status === "verified" ? "default" : "secondary"
              }
            >
              {org?.verification_status || "unverified"}
            </Badge>
          </div>
        </div>
      </Card>

      {isOwner && (
        <Card className="p-6">
          <SectionHeading
            eyebrow="Company settings"
            title="Edit company details"
            description="Only organization owners can update company information."
          />
          <Button asChild variant="ghost" size="sm">
            <a href="/employer/settings">Edit company</a>
          </Button>
        </Card>
      )}
    </div>
  );
}

function Badge({
  children,
  variant = "default",
}: {
  children: React.ReactNode;
  variant?: "default" | "secondary";
}) {
  const base = "rounded-lg px-3 py-1 text-xs font-mono uppercase tracking-wider";
  const styles =
    variant === "default"
      ? "border border-accent text-accent"
      : "border border-border text-muted-foreground";
  return <span className={`${base} ${styles}`}>{children}</span>;
}