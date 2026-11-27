import Link from "next/link";

import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center gap-6 overflow-hidden px-5 py-16 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
      />

      <div className="relative">
        <ShortlistLogo href="/" />
      </div>

      <p className="relative font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
        404 / Page not found
      </p>

      <h1 className="relative max-w-md text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
        This page is not on the shortlist.
      </h1>

      <p className="relative max-w-sm text-sm leading-relaxed text-muted-foreground">
        The page you are looking for does not exist or has moved.
      </p>

      <div className="relative flex flex-col gap-3 sm:flex-row">
        <Button asChild>
          <Link href="/">Back to home</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/signup">Create an account</Link>
        </Button>
      </div>
    </main>
  );
}
