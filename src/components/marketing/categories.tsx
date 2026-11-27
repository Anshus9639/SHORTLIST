import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { technicalCategories } from "@/lib/constants/marketplace";

export function Categories() {
  return (
    <section
      id="domains"
      className="scroll-mt-24 border-b border-border/60 py-20 sm:py-24"
    >
      <Container>
        <SectionHeading
          eyebrow="01 / Technical domains"
          title="Built for technical work."
          description="SHORTLIST is exclusively for technical hiring. These are the domains the marketplace is being built around — no generalist recruitment, no noise."
        />

        <ul className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {technicalCategories.map((category, index) => (
            <li
              key={category.slug}
              className="group relative bg-background p-6 transition-colors hover:bg-surface"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="grid size-10 place-items-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors group-hover:border-accent/30 group-hover:text-accent">
                  <category.icon className="size-[18px]" aria-hidden="true" />
                </span>
                <span className="font-mono text-[10px] text-muted-foreground/50">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-5 text-[15px] font-medium tracking-[-0.01em]">
                {category.name}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                {category.description}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
