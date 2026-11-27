import Link from "next/link";
import { Terminal } from "lucide-react";

import { AuthCard } from "@/components/shared/auth-card";
import { Button } from "@/components/ui/button";

const steps = [
  "Create a Supabase project and copy the project URL.",
  "Copy the publishable key from Project Settings → API Keys.",
  "Add both values to .env.local, then restart the dev server.",
  "Apply supabase/migrations/ to create the profiles table.",
];

export function SupabaseSetupNotice() {
  return (
    <AuthCard
      title="Connect Supabase to enable accounts"
      description="The authentication screens are built, but this environment does not have Supabase credentials yet."
      footer={
        <p>
          Full instructions are in{" "}
          <span className="font-mono text-xs text-foreground">
            docs/SUPABASE_SETUP.md
          </span>
          .
        </p>
      }
    >
      <div className="space-y-5">
        <ol className="space-y-3">
          {steps.map((step, index) => (
            <li key={step} className="flex gap-3 text-sm text-muted-foreground">
              <span className="mt-0.5 w-4 shrink-0 font-mono text-[11px] text-accent/80">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>

        <div className="rounded-lg border border-border bg-background p-4">
          <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
            <Terminal className="size-3.5" aria-hidden="true" />
            Required environment variables
          </p>
          <pre className="mt-3 overflow-x-auto font-mono text-[11px] leading-relaxed text-foreground/90">
            <code>{`NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000`}</code>
          </pre>
        </div>

        <Button asChild variant="secondary" className="w-full">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </AuthCard>
  );
}
