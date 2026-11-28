import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getFullCandidateProfile, hasCandidateProfile } from "@/lib/candidate/actions";
import { isSupabaseConfigured } from "@/config/env";

export const metadata: Metadata = {
  title: "Candidate Profile · SHORTLIST",
  description: "Your technical profile on SHORTLIST.",
};

export default function CandidateProfilePage() {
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
            <ProfileContent />
          </Suspense>
        </Container>
      </main>
    </div>
  );
}

async function ProfileContent() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const hasProfile = await hasCandidateProfile();

  if (!hasProfile) {
    redirect("/candidate/onboarding");
  }

  const { profile, skills, experiences, educations, projects } =
    await getFullCandidateProfile();

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Candidate profile"
        title={profile?.headline || "Your technical profile"}
        description={profile?.summary || "No summary added yet."}
      />

      {/* Profile overview */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-surface-secondary flex items-center justify-center text-accent">
              <span className="text-4xl">👤</span>
            </div>
            <div>
              <h2 className="text-xl font-semibold">{profile?.headline || "Technical Professional"}</h2>
              <p className="text-sm text-muted-foreground">
                {profile?.location || "Location not set"} · {profile?.country || ""}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Badge variant="default">{profile?.experience_level || "Junior"}</Badge>
            <Badge variant="secondary">{profile?.availability || "Available"}</Badge>
          </div>
        </div>
      </Card>

      {/* Skills */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <SectionHeading eyebrow="Skills" title="Technical skills" />
          <Button asChild variant="ghost" size="sm">
            <a href="/candidate/onboarding">Edit</a>
          </Button>
        </div>
        {skills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <span
                key={skill.id}
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-mono text-muted-foreground"
              >
                {skill.skill_name}{skill.proficiency ? ` · ${skill.proficiency}` : ""}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No skills added yet.</p>
        )}
      </Card>

      {/* Experience */}
      {experiences.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <SectionHeading eyebrow="Experience" title="Work experience" />
            <Button asChild variant="ghost" size="sm">
              <a href="/candidate/onboarding">Edit</a>
            </Button>
          </div>
          <div className="space-y-4">
            {experiences.map((exp) => (
              <div key={exp.id} className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{exp.job_title}</span>
                  <span className="text-xs font-mono text-muted-foreground">{exp.is_current ? "Current" : "Past"}</span>
                </div>
                <span className="text-sm text-muted-foreground">{exp.company_name}</span>
                <span className="text-xs text-muted-foreground">
                  {exp.start_date} – {exp.end_date || "Present"}
                </span>
                {exp.description && (
                  <p className="mt-1 text-sm text-foreground/80">{exp.description}</p>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Education */}
      {educations.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <SectionHeading eyebrow="Education" title="Education" />
            <Button asChild variant="ghost" size="sm">
              <a href="/candidate/onboarding">Edit</a>
            </Button>
          </div>
          <div className="space-y-4">
            {educations.map((edu) => (
              <div key={edu.id} className="space-y-1">
                <span className="font-semibold">{edu.institution}</span>
                <span className="text-sm text-muted-foreground">
                  {edu.degree || ""}{edu.field_of_study ? ` · ${edu.field_of_study}` : ""}
                </span>
                <span className="text-xs text-muted-foreground">
                  {edu.start_date || ""} – {edu.end_date || "Present"}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <SectionHeading eyebrow="Projects" title="Technical projects" />
            <Button asChild variant="ghost" size="sm">
              <a href="/candidate/onboarding">Edit</a>
            </Button>
          </div>
          <div className="space-y-4">
            {projects.map((proj) => (
              <div key={proj.id} className="space-y-1">
                <span className="font-semibold">{proj.title}</span>
                {proj.technologies.length > 0 && (
                  <span className="text-xs font-mono text-muted-foreground">
                    {proj.technologies.join(", ")}
                  </span>
                )}
                {proj.description && (
                  <p className="mt-1 text-sm text-foreground/80">{proj.description}</p>
                )}
              </div>
            ))}
          </div>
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