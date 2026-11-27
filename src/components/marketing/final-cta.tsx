import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="py-20 sm:py-24">
      <Container>
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface px-6 py-14 sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-dot opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[520px] -translate-x-1/2 rounded-full bg-accent/[0.06] blur-3xl"
          />

          <div className="relative mx-auto max-w-2xl text-center">
            <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
              SHORTLIST / GET STARTED
            </p>
            <h2 className="mt-5 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl lg:text-[2.9rem] lg:leading-[1.06]">
              Your next opportunity starts here.
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              Create an account to join the technical hiring marketplace we are
              building.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/signup">
                  Find opportunities
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="secondary"
                className="w-full sm:w-auto"
              >
                <Link href="/signup">Hire engineers</Link>
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
