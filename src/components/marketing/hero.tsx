import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { technicalCategories } from "@/lib/constants/marketplace";

const domainRail = [
  "Software",
  "AI / ML",
  "Data",
  "Cloud",
  "Security",
  "Mobile",
  "Embedded",
] as const;

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-accent/[0.05] blur-3xl"
      />

      <Container className="relative py-16 sm:py-20 lg:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
          <div className="animate-rise">
            <p className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase sm:text-[11px]">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-success"
              />
              SHORTLIST / TECH TALENT NETWORK
            </p>

            <h1 className="mt-6 text-4xl leading-[1.03] font-semibold tracking-[-0.035em] sm:text-5xl md:text-6xl lg:text-[4.15rem]">
              Find engineers.
              <span className="mt-1 block text-muted-foreground">
                Not just resumes.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-lg">
              A dedicated hiring marketplace connecting ambitious startups with
              technical talent across software engineering, AI, data, cloud and
              beyond.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/signup">
                  Explore opportunities
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="secondary"
                className="w-full sm:w-auto"
              >
                <Link href="/#startups">Hire technical talent</Link>
              </Button>
            </div>

            <p className="mt-5 text-sm text-muted-foreground">
              New to SHORTLIST?{" "}
              <Link
                href="/signup"
                className="rounded-sm text-foreground underline decoration-border underline-offset-4 transition-colors outline-none hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring/70"
              >
                Create an account
              </Link>
            </p>

            <p className="mt-10 hidden flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[10px] tracking-[0.16em] text-muted-foreground/80 uppercase sm:flex">
              {domainRail.map((domain, index) => (
                <span key={domain} className="flex items-center gap-3">
                  {index > 0 ? (
                    <span
                      aria-hidden="true"
                      className="size-1 rounded-full bg-border"
                    />
                  ) : null}
                  {domain}
                </span>
              ))}
            </p>
          </div>

          <div className="animate-rise-delay lg:pl-4">
            <div className="rounded-2xl border border-border bg-surface/70 p-1.5 shadow-[0_30px_80px_-40px_rgb(0_0_0/0.9)]">
              <div className="overflow-hidden rounded-xl border border-border/70 bg-background/70">
                <div className="flex items-center justify-between border-b border-border/70 px-5 py-4">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
                    Marketplace index
                  </span>
                  <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                    08 domains
                  </span>
                </div>

                <ul className="divide-y divide-border/60">
                  {technicalCategories.map((category, index) => (
                    <li
                      key={category.slug}
                      className="flex items-center gap-3.5 px-5 py-3"
                    >
                      <span className="w-4 font-mono text-[10px] text-muted-foreground/60">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <category.icon
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span className="truncate text-[13px] text-foreground/90">
                        {category.name}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="flex items-center justify-between border-t border-border/70 px-5 py-4">
                  <span className="text-xs text-muted-foreground">
                    Technical hiring only.
                  </span>
                  <span aria-hidden="true" className="flex items-end gap-1">
                    <span className="h-1.5 w-1 rounded-sm bg-border" />
                    <span className="h-2.5 w-1 rounded-sm bg-border" />
                    <span className="h-4 w-1 rounded-sm bg-accent/70" />
                  </span>
                </div>
              </div>
            </div>
            <p className="mt-4 px-1 font-mono text-[10px] tracking-[0.14em] text-muted-foreground/60 uppercase">
              Category preview · not live listings
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
