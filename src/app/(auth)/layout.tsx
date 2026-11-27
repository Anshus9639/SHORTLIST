import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { SupabaseSetupNotice } from "@/components/auth/supabase-setup-notice";
import { Container } from "@/components/shared/container";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { isSupabaseConfigured } from "@/config/env";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const configured = isSupabaseConfigured();

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-72 w-[640px] -translate-x-1/2 rounded-full bg-accent/[0.05] blur-3xl"
      />

      <header className="relative z-10 border-b border-border/60">
        <Container className="flex h-16 items-center justify-between">
          <ShortlistLogo href="/" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-sm text-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/70"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to home
          </Link>
        </Container>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-12 sm:py-16">
        {configured ? children : <SupabaseSetupNotice />}
      </main>

      <footer className="relative z-10 py-6 text-center text-xs text-muted-foreground">
        <p>
          Technical hiring only.
          <span aria-hidden="true" className="px-2 text-border">
            /
          </span>
          SHORTLIST
        </p>
      </footer>
    </div>
  );
}
