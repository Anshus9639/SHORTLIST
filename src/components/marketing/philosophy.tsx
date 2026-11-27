import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { philosophyPrinciples } from "@/lib/constants/marketplace";

export function Philosophy() {
  return (
    <section className="border-b border-border/60 py-20 sm:py-24">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <SectionHeading
              eyebrow="03 / Product philosophy"
              title="Technical hiring deserves a better signal."
              description="Resumes flatten technical work into keywords. SHORTLIST is being designed to surface the evidence that actually predicts good engineering hires."
            />

            <div className="mt-8 rounded-xl border border-border bg-surface/60 p-5">
              <p className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
                Product principle
              </p>
              <p className="mt-3 text-sm leading-relaxed">
                Marketplace first. Talent discovery second. AI as the enabling
                layer — not the product.
              </p>
            </div>
          </div>

          <ol className="space-y-px overflow-hidden rounded-xl border border-border bg-border">
            {philosophyPrinciples.map((principle, index) => (
              <li key={principle.title} className="bg-background p-6 sm:p-7">
                <div className="flex items-baseline gap-4">
                  <span className="w-6 shrink-0 font-mono text-[11px] text-muted-foreground/60">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-base font-medium tracking-[-0.01em]">
                      {principle.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {principle.description}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
