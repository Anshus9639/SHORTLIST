"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";

import { AuthAlert } from "@/components/shared/auth-alert";
import { AuthCard } from "@/components/shared/auth-card";
import { FormField } from "@/components/shared/form-field";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginAction } from "@/lib/auth/actions";
import { applyServerFieldErrors } from "@/lib/auth/form";
import type { AuthActionState } from "@/lib/auth/types";
import { loginSchema, type LoginValues } from "@/lib/validation/auth";

export function LoginForm() {
  const searchParams = useSearchParams();
  const [state, setState] = React.useState<AuthActionState | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const callbackError = searchParams.get("error");
  const callbackMessage =
    callbackError === "callback"
      ? "We could not complete sign-in. The link may have expired — try signing in again."
      : callbackError === "config"
        ? "Authentication is not configured in this environment."
        : null;

  const alertMessage =
    state?.status === "error" ? state.message : callbackMessage;

  function onSubmit(values: LoginValues) {
    setState(null);
    form.clearErrors();

    startTransition(async () => {
      const result = await loginAction(values);

      if (result?.status === "error") {
        setState(result);
        applyServerFieldErrors(form, result.fieldErrors);
      }
    });
  }

  const { errors } = form.formState;

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to your SHORTLIST account."
      footer={
        <p>
          New to SHORTLIST?{" "}
          <Link
            href="/signup"
            className="rounded-sm text-foreground underline decoration-border underline-offset-4 transition-colors outline-none hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring/70"
          >
            Create an account
          </Link>
        </p>
      }
    >
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
        {alertMessage ? <AuthAlert>{alertMessage}</AuthAlert> : null}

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
          labelAction={
            <Link
              href="/forgot-password"
              className="rounded-sm text-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/70"
            >
              Forgot password?
            </Link>
          }
        >
          <PasswordInput
            id="password"
            autoComplete="current-password"
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? "password-error" : undefined}
            {...form.register("password")}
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
              Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>
    </AuthCard>
  );
}
