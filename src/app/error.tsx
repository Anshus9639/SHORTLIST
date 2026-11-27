"use client";

import Link from "next/link";

import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-5 py-16 text-center">
      <ShortlistLogo href="/" />

      <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
        500 / Unexpected error
      </p>

      <h1 className="max-w-md text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
        Something went wrong.
      </h1>

      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
        The page could not be rendered. Try again, or return to the homepage.
      </p>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="button" onClick={reset}>
          Try again
        </Button>
        <Button asChild variant="secondary">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </main>
  );
}
