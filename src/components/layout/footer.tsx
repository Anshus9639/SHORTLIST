import Link from "next/link";

import { Container } from "@/components/shared/container";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/config/site";

const footerColumns = [
  {
    title: "Candidates",
    links: [
      { label: "Explore domains", href: "/#domains" },
      { label: "For candidates", href: "/#candidates" },
      { label: "Create an account", href: "/signup" },
      { label: "Log in", href: "/login" },
    ],
  },
  {
    title: "Startups",
    links: [
      { label: "For startups", href: "/#startups" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Create an account", href: "/signup" },
    ],
  },
] as const;

const pendingLegal = ["Privacy", "Terms", "Contact"] as const;

export async function Footer() {
  "use cache";

  return (
    <footer className="border-t border-border/70 bg-background">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-12">
          <div>
            <ShortlistLogo href="/" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
              {siteConfig.description}
            </p>
            <p className="mt-5 font-mono text-[10px] tracking-[0.18em] text-muted-foreground/70 uppercase">
              Technical hiring only.
            </p>
          </div>

          {footerColumns.map((column) => (
            <div key={column.title}>
              <h2 className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
                {column.title}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.label}`}>
                    <Link
                      href={link.href}
                      className="rounded-sm text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/70"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
              Company
            </h2>
            <ul className="mt-4 space-y-2.5">
              {pendingLegal.map((label) => (
                <li
                  key={label}
                  className="flex items-center gap-2 text-sm text-muted-foreground/60"
                >
                  <span>{label}</span>
                  <span className="rounded border border-border px-1.5 py-px font-mono text-[9px] tracking-[0.12em] text-muted-foreground/70 uppercase">
                    Soon
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SHORTLIST. All rights reserved.</p>
          <p className="font-mono text-[10px] tracking-[0.16em] uppercase">
            Find engineers. Not just resumes.
          </p>
        </div>
      </Container>
    </footer>
  );
}
