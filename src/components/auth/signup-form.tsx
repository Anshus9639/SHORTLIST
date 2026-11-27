"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, MailCheck } from "lucide-react";
import { useForm } from "react-hook-form";

import { AuthAlert } from "@/components/shared/auth-alert";
import { AuthCard } from "@/components/shared/auth-card";
import { FormField } from "@/components/shared/form-field";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signUpAction } from "@/lib/auth/actions";
import { applyServerFieldErrors } from "@/lib/auth/form";
import type { AuthActionState } from "@/lib/auth/types";
import { signUpSchema, type SignUpValues } from "@/lib/validation/auth";

export function SignUpForm() {
  const [state, setState] = React.useState<AuthActionState | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const form = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  function onSubmit(values: SignUpValues) {
    setState(null);
    form.clearErrors();

    startTransition(async () => {
      const result = await signUpAction(values);

      if (result?.status === "error") {
        setState(result);
        applyServerFieldErrors(form, result.fieldErrors);
        return;
      }

      if (result?.status === "success") {
        setState(result);
      }
    });
  }

  if (state?.status === "success") {
    return (
      <AuthCard
        title="Check your email"
        description={`We sent a confirmation link to ${
          state.email ?? "your inbox"
        }.`}
      >
        <div className="space-y-5">
          <div className="flex gap-3 rounded-lg border border-border bg-background p-4 text-sm leading-relaxed text-muted-foreground">
            <MailCheck
              className="mt-0.5 size-4 shrink-0 text-success"
              aria-hidden="true"
            />
            <p>
              Open the link to activate your account. If it does not arrive
              within a few minutes, check your spam folder.
            </p>
          </div>

          <Button asChild variant="secondary" className="w-full" size="lg">
            <Link href="/login">Back to login</Link>
          </Button>

          <button
            type="button"
            onClick={() => setState(null)}
            className="w-full rounded-sm text-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/70"
          >
            Use a different email
          </button>
        </div>
      </AuthCard>
    );
  }

  const { errors } = form.formState;

  return (
    <AuthCard
      title="Create your account"
      description="Join the technical hiring marketplace we are building."
      footer={
        <p>
          Already have an account?{" "}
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

        <FormField
          id="fullName"
          label="Full name"
          error={errors.fullName?.message}
        >
          <Input
            id="fullName"
            autoComplete="name"
            placeholder="Ada Lovelace"
            aria-invalid={errors.fullName ? true : undefined}
            aria-describedby={errors.fullName ? "fullName-error" : undefined}
            {...form.register("fullName")}
          />
        </FormField>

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

        <FormField
          id="password"
          label="Password"
          error={errors.password?.message}
          hint="At least 8 characters, including a letter and a number."
        >
          <PasswordInput
            id="password"
            autoComplete="new-password"
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={
              errors.password ? "password-error" : "password-hint"
            }
            {...form.register("password")}
          />
        </FormField>

        <FormField
          id="confirmPassword"
          label="Confirm password"
          error={errors.confirmPassword?.message}
        >
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            aria-invalid={errors.confirmPassword ? true : undefined}
            aria-describedby={
              errors.confirmPassword ? "confirmPassword-error" : undefined
            }
            {...form.register("confirmPassword")}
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
              Creating account…
            </>
          ) : (
            "Create account"
          )}
        </Button>

        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          Candidate and company profiles arrive in the next milestone. For now,
          an account gives you access to the SHORTLIST foundation.
        </p>
      </form>
    </AuthCard>
  );
}
