"use client";

import * as React from "react";
import { redirect } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/shared/form-field";
import { AuthAlert } from "@/components/shared/auth-alert";
import {
  organizationSchema,
  organizationFormDefaults,
} from "@/lib/validation/identity";
import { createOrganization } from "@/lib/organization/actions";

type OrganizationValues = typeof organizationFormDefaults;

export function EmployerOnboardingForm() {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const form = useForm<OrganizationValues>({
    resolver: zodResolver(organizationSchema),
    defaultValues: organizationFormDefaults,
  });

  const handleSubmit = async (values: OrganizationValues) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const result = await createOrganization({
        p_name: values.name,
        p_slug: values.slug,
        p_website: values.website || undefined,
        p_description: values.description || undefined,
        p_industry: values.industry || undefined,
        p_company_size: values.company_size || undefined,
        p_headquarters: values.headquarters || undefined,
        p_logo_url: values.logo_url || undefined,
      });

      if (!result.success) {
        setError(result.error || "Failed to create organization");
        setIsSubmitting(false);
        return;
      }

      redirect("/employer/company");
    } catch {
      setError("An unexpected error occurred");
      setIsSubmitting(false);
    }
  };

  const { errors } = form.formState;

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      {error && <AuthAlert>{error}</AuthAlert>}

      <Card className="p-6">
        <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">Company details</h2>
        <h3 className="text-lg font-semibold">Your organization</h3>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            id="name"
            label="Company name"
            error={errors.name?.message}
          >
            <Input
              id="name"
              autoComplete="organization"
              placeholder="e.g. Acme Corp"
              {...form.register("name")}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? "name-error" : undefined}
            />
          </FormField>
          <FormField id="slug" label="Company slug" error={errors.slug?.message}>
            <Input
              id="slug"
              placeholder="e.g. acme-corp"
              {...form.register("slug")}
              aria-invalid={errors.slug ? true : undefined}
              aria-describedby={errors.slug ? "slug-error" : undefined}
            />
            {errors.slug && (
              <p id="slug-error" role="alert" className="text-xs text-error">
                {errors.slug.message}
              </p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              Used in your company profile URL
            </p>
          </FormField>
        </div>

        <FormField id="website" label="Website">
          <Input
            id="website"
            autoComplete="url"
            placeholder="https://acme.example.com"
            {...form.register("website")}
            aria-invalid={errors.website ? true : undefined}
            aria-describedby={errors.website ? "website-error" : undefined}
          />
        </FormField>

        <FormField id="description" label="Description">
          <textarea
            id="description"
            {...form.register("description")}
            className="flex w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
            rows={4}
            placeholder="What does your team build?"
          />
        </FormField>

        <div className="grid gap-4 md:grid-cols-3">
          <FormField id="industry" label="Industry">
            <Input
              id="industry"
              placeholder="e.g. AI, Fintech, Healthtech"
              {...form.register("industry")}
            />
          </FormField>
          <FormField id="company_size" label="Company size">
            <select
              id="company_size"
              {...form.register("company_size")}
              className="w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
            >
              <option value="">Select company size</option>
              <option value="1-10">1-10</option>
              <option value="11-50">11-50</option>
              <option value="51-200">51-200</option>
              <option value="201-500">201-500</option>
              <option value="501-1000">501-1000</option>
              <option value="1000+">1000+</option>
            </select>
          </FormField>
          <FormField id="headquarters" label="Headquarters">
            <Input
              id="headquarters"
              placeholder="e.g. San Francisco, CA"
              {...form.register("headquarters")}
            />
          </FormField>
        </div>

        <FormField id="logo_url" label="Logo URL">
          <Input
            id="logo_url"
            placeholder="https://example.com/logo.png"
            {...form.register("logo_url")}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Image uploads are not available in this milestone.
          </p>
        </FormField>
      </Card>

      <div className="flex justify-between items-center pt-6 border-t border-border">
        <Button
          type="button"
          variant="secondary"
          onClick={() => redirect("/account")}
        >
          Back to account
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin size-4 mr-2" /> Creating company…
            </>
          ) : (
            "Create company profile"
          )}
        </Button>
      </div>
    </form>
  );
}