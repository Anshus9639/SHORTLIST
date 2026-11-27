"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";

import { AuthAlert } from "@/components/shared/auth-alert";
import { AuthCard } from "@/components/shared/auth-card";
import { FormField } from "@/components/shared/form-field";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { updatePasswordAction } from "@/lib/auth/actions";
import { applyServerFieldErrors } from "@/lib/auth/form";
import type { AuthActionState } from "@/lib/auth/types";
import {
  updatePasswordSchema,
  type UpdatePasswordValues,
} from "@/lib/validation/auth";

export function ResetPasswordForm() {
  const [state, setState] = React.useState<AuthActionState | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const form = useForm<UpdatePasswordValues>({
    resolver: zodResolver(updatePasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  function onSubmit(values: UpdatePasswordValues) {
    setState(null);
    form.clearErrors();

    startTransition(async () => {
      const result = await updatePasswordAction(values);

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
        title="Password updated"
        description="Your SHORTLIST account is ready to use."
      >
        <div className="space-y-5">
          <div className="flex gap-3 rounded-lg border border-border bg-background p-4 text-sm leading-relaxed text-muted-foreground">
            <CircleCheck
              className="mt-0.5 size-4 shrink-0 text-success"
              aria-hidden="true"
            />
            <p>{state.message}</p>
          </div>

          <Button asChild className="w-full" size="lg">
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      </AuthCard>
    );
  }

  const { errors } = form.formState;

  return (
    <AuthCard
      title="Choose a new password"
      description="Your reset link signed you in temporarily so you can set a new password."
      footer={
        <p>
          <Link
            href="/forgot-password"
            className="rounded-sm text-foreground underline decoration-border underline-offset-4 transition-colors outline-none hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring/70"
          >
            Request a new reset link
          </Link>
        </p>
      }
    >
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
        {state?.status === "error" && state.message ? (
          <AuthAlert>{state.message}</AuthAlert>
        ) : null}

        <FormField
          id="password"
          label="New password"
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
          label="Confirm new password"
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
              Updating password…
            </>
          ) : (
            "Update password"
          )}
        </Button>
      </form>
    </AuthCard>
  );
}
