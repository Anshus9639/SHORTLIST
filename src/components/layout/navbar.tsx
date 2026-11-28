"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useRouter } from "next/navigation";

import { Container } from "@/components/shared/container";
import { ShortlistLogo } from "@/components/shared/shortlist-logo";
import { Button } from "@/components/ui/button";
import { primaryNavigation } from "@/lib/constants/marketplace";
import { isSupabaseConfigured } from "@/config/env";
import { createClient } from "@/lib/supabase/client";
import { hasCandidateProfile } from "@/lib/candidate/actions";
import { getOrganizationMemberships } from "@/lib/organization/actions";

export function Navbar() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [session, setSession] = React.useState<{
    authenticated: boolean;
    hasCandidate: boolean;
    hasEmployer: boolean;
  } | null>(null);

  React.useEffect(() => {
    let mounted = true;

    async function checkSession() {
      if (!mounted || !isSupabaseConfigured()) {
        if (!mounted) return;
        setSession({ authenticated: false, hasCandidate: false, hasEmployer: false });
        return;
      }

      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!mounted) {
          return;
        }

        if (!user) {
          setSession({ authenticated: false, hasCandidate: false, hasEmployer: false });
          return;
        }

        const [hasCandidate, memberships] = await Promise.all([
          hasCandidateProfile(),
          getOrganizationMemberships(),
        ]);

        if (!mounted) {
          return;
        }

        setSession({
          authenticated: true,
          hasCandidate,
          hasEmployer: memberships.length > 0,
        });
      } catch {
        if (!mounted) {
          return;
        }
        setSession({ authenticated: false, hasCandidate: false, hasEmployer: false });
      }
    }

    checkSession();
    return () => {
      mounted = false;
    };
  }, []);

  React.useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const closeMenu = () => setOpen(false);

  const isAuthenticated = session?.authenticated ?? false;
  const hasCandidate = session?.hasCandidate ?? false;
  const hasEmployer = session?.hasEmployer ?? false;

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <Container className="grid h-16 grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
        <ShortlistLogo href="/" className="justify-self-start" />

        <nav
          aria-label="Primary"
          className="hidden items-center gap-0.5 lg:flex"
        >
          {primaryNavigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors outline-none hover:bg-surface-secondary/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/70"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 justify-self-end lg:flex">
          {!isAuthenticated ? (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/signup">
                  Get started
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/workspace">Workspace</Link>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleSignOut}
              >
                Sign out
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          className="grid size-10 place-items-center justify-self-end rounded-md border border-border text-foreground transition-colors outline-none hover:bg-surface-secondary/70 focus-visible:ring-2 focus-visible:ring-ring/70 lg:hidden"
        >
          {open ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Menu className="size-5" aria-hidden="true" />
          )}
        </button>
      </Container>

      {open ? (
        <div
          id="mobile-navigation"
          className="absolute inset-x-0 top-full border-b border-border bg-background/95 backdrop-blur-md lg:hidden"
        >
          <Container className="py-4">
            <nav aria-label="Mobile" className="flex flex-col">
              {primaryNavigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className="border-b border-border/60 py-3 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/70"
                >
                  {item.label}
                </Link>
              ))}
              {!isAuthenticated ? (
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <Button asChild variant="secondary">
                    <Link href="/login" onClick={closeMenu}>
                      Log in
                    </Link>
                  </Button>
                  <Button asChild>
                    <Link href="/signup" onClick={closeMenu}>
                      Get started
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="mt-5 space-y-2">
                  <Button
                    asChild
                    variant="ghost"
                    onClick={closeMenu}
                    className="w-full text-left"
                  >
                    <Link href="/workspace">Workspace</Link>
                  </Button>
                  {hasCandidate && (
                    <Button
                      asChild
                      variant="ghost"
                      onClick={closeMenu}
                      className="w-full text-left"
                    >
                      <Link href="/candidate/profile">Candidate profile</Link>
                    </Button>
                  )}
                  {hasEmployer && (
                    <Button
                      asChild
                      variant="ghost"
                      onClick={closeMenu}
                      className="w-full text-left"
                    >
                      <Link href="/employer/company">Company profile</Link>
                    </Button>
                  )}
                  <Button
                    variant="secondary"
                    onClick={() => {
                      closeMenu();
                      handleSignOut();
                    }}
                    className="w-full"
                  >
                    Sign out
                  </Button>
                </div>
              )}
            </nav>
          </Container>
        </div>
      ) : null}
    </header>
  );
}