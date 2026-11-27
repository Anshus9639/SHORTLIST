"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, MailCheck } from "lucide-react";
import { useForm } from "react-hook-form";

import { AuthAlert } from "@/components/shared/auth-alert";
import { AuthCard } from "@/components/shared/auth-card";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { forgotPasswordAction } from "@/lib/auth/actions";
import { applyServerFieldErrors } from "@/lib/auth/form";
import type { AuthActionState } from "@/lib/auth/types";
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/lib/validation/auth";

export function ForgotPasswordForm() {
  const [state, setState] = React.useState<AuthActionState | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  function onSubmit(values: ForgotPasswordValues) {
    setState(null);
    form.clearErrors();

    startTransition(async () => {
      const result = await forgotPasswordAction(values);

      if (result?.status === "error") {
        setState(result);
        applyServerFieldErrors(form, result.fieldErrors);
        return;
      }

      setState(result);
    });
  }

  if (state?.status === "success") {
    return (
      <AuthCard
        title="Check your email"
        description="Password reset instructions are on the way."
        footer={
          <p>
            Remembered it?{" "}
            <Link
              href="/login"
              className="rounded-sm text-foreground underline decoration-border underline-offset-4 transition-colors outline-none hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring/70"
            >
              Log in
            </Link>
          </p>
        }
      >
        <div className="space-y-5">
          <div className="flex gap-3 rounded-lg border border-border bg-background p-4 text-sm leading-relaxed text-muted-foreground">
            <MailCheck
              className="mt-0.5 size-4 shrink-0 text-success"
              aria-hidden="true"
            />
            <p>{state.message}</p>
          </div>

          <Button
            type="button"
            variant="secondary"
            className="w-full"
            size="lg"
            onClick={() => setState(null)}
          >
            Use a different email
          </Button>
        </div>
      </AuthCard>
    );
  }

  const { errors } = form.formState;

  return (
    <AuthCard
      title="Reset your password"
      description="Enter the email associated with your account and we will send a reset link."
      footer={
        <p>
          Remembered it?{" "}
          <Link
            href="/login"
            className="rounded-sm text-foreground underline decoration-border underline-offset-4 transition-colors outline-none hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring/70"
          >
            Log in
          </Link>
        </p>
      }
    >
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
        {state?.status === "error" && state.message ? (
          <AuthAlert>{state.message}</AuthAlert>
        ) : null}

        <FormField id="email" label="Email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@company.com"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...form.register("email")}
          />
        </FormField>

        <Button
          type="submit"
          className="w-full"
          size="lg"
          disabled={isPending}
          aria-busy={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              Sending reset link…
            </>
          ) : (
            "Send reset link"
          )}
        </Button>
      </form>
    </AuthCard>
  );
}
