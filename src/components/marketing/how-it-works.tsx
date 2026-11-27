import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Info,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { candidateSteps, startupSteps } from "@/lib/constants/marketplace";

type RolePanelProps = {
  id: string;
  label: string;
  title: string;
  icon: LucideIcon;
  steps: readonly { title: string; description: string }[];
};

function RolePanel({ id, label, title, icon: Icon, steps }: RolePanelProps) {
  return (
    <div
      id={id}
      className="scroll-mt-24 rounded-2xl border border-border bg-surface/50 p-6 sm:p-8"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-lg border border-border bg-background text-accent">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <span className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
          {label}
        </span>
      </div>

      <h3 className="mt-5 text-xl font-medium tracking-[-0.02em]">{title}</h3>

      <ol className="mt-6 space-y-5">
        {steps.map((step, index) => (
          <li key={step.title} className="flex gap-4">
            <span className="mt-0.5 w-5 shrink-0 font-mono text-[11px] text-accent/80">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <p className="text-sm font-medium">{step.title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-7 border-t border-border/70 pt-5">
        <Link
          href="/signup"
          className="inline-flex items-center gap-1.5 rounded-sm text-sm text-foreground transition-colors outline-none hover:text-accent focus-visible:ring-2 focus-visible:ring-ring/70"
        >
          Create an account
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 border-b border-border/60 py-20 sm:py-24"
    >
      <Container>
        <SectionHeading
          eyebrow="02 / How it works"
          title="Two paths. One standard."
          description="Candidates and startups use the same marketplace from different sides. Both are built around technical evidence."
        />

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <RolePanel
            id="candidates"
            label="For candidates"
            title="Build a profile that shows your work."
            icon={UserRound}
            steps={candidateSteps}
          />
          <RolePanel
            id="startups"
            label="For startups"
            title="Hire against evidence, not keywords."
            icon={Building2}
            steps={startupSteps}
          />
        </div>

        <p className="mt-6 flex max-w-3xl items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          Foundation release: account creation and authentication are available
          today. The marketplace workflows described above are in development.
        </p>
      </Container>
    </section>
  );
}
