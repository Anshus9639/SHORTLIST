import Link from "next/link";

import { cn } from "@/lib/utils";

type ShortlistLogoProps = {
  href?: string | null;
  className?: string;
  markClassName?: string;
  wordmarkClassName?: string;
};

export function ShortlistLogo({
  href = "/",
  className,
  markClassName,
  wordmarkClassName,
}: ShortlistLogoProps) {
  const content = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-[9px] border border-border bg-surface transition-colors group-hover:border-foreground/25",
          markClassName,
        )}
      >
        <svg viewBox="0 0 18 18" fill="none" className="size-[18px]">
          <path
            d="M3 5h12"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M3 9h8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M3 13h4.5"
            stroke="var(--accent)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span
        className={cn(
          "text-[12px] font-semibold tracking-[0.22em] text-foreground sm:text-[13px]",
          wordmarkClassName,
        )}
      >
        SHORTLIST
      </span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        aria-label="SHORTLIST — home"
        className={cn(
          "group inline-flex items-center gap-2.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:ring-offset-4 focus-visible:ring-offset-background",
          className,
        )}
      >
        {content}
      </Link>
    );
  }

  return <span className={cn("inline-flex items-center gap-2.5", className)}>{content}</span>;
}
