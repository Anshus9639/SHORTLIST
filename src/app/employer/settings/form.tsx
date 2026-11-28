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
import {
  getOrganizationMemberships,
  updateOrganization,
  isOrganizationOwner,
} from "@/lib/organization/actions";

type OrganizationValues = typeof organizationFormDefaults;

export function EmployerSettingsForm() {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [org, setOrg] = React.useState<{
    id: string;
    name: string;
    slug: string;
    website: string | null;
    description: string | null;
    industry: string | null;
    company_size: string | null;
    headquarters: string | null;
    logo_url: string | null;
    verification_status: string;
  } | null>(null);
  const [isOwner, setIsOwner] = React.useState(false);

  const form = useForm<OrganizationValues>({
    resolver: zodResolver(organizationSchema),
    defaultValues: organizationFormDefaults,
  });

  const loadOrganization = React.useCallback(async () => {
    const memberships = await getOrganizationMemberships();
    if (memberships.length === 0) {
      redirect("/employer/onboarding");
      return;
    }

    const membership = memberships[0] as {
      id: string;
      organization_id: string;
      user_id: string;
      role: string;
      status: string;
      created_at: string;
      organizations: Array<{
        id: string;
        name: string;
        slug: string;
        description: string | null;
        industry: string | null;
        company_size: string | null;
        headquarters: string | null;
        website: string | null;
        logo_url: string | null;
        verification_status: string;
      }> | null;
    };

    const orgData = membership.organizations?.[0];

    if (!orgData) {
      redirect("/employer/onboarding");
      return;
    }

    const owner = await isOrganizationOwner(membership.organization_id);
    setOrg(orgData);
    setIsOwner(owner);

    form.reset({
      name: orgData.name,
      slug: orgData.slug,
      website: orgData.website || "",
      description: orgData.description || undefined,
      industry: orgData.industry || undefined,
      company_size: (orgData.company_size as OrganizationValues["company_size"]) || undefined,
      headquarters: orgData.headquarters || undefined,
      logo_url: orgData.logo_url || undefined,
    });
  }, [setOrg, setIsOwner, form]);

  React.useEffect(() => {
    (async () => {
      await loadOrganization();
    })();
  }, [loadOrganization]);

  const handleSubmit = async (values: OrganizationValues) => {
    if (!org || !isOwner) {
      setError("You do not have owner permissions for this company.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const result = await updateOrganization(org.id, {
        name: values.name,
        slug: values.slug,
        website: values.website || undefined,
        description: values.description || undefined,
        industry: values.industry || undefined,
        company_size: values.company_size || undefined,
        headquarters: values.headquarters || undefined,
        logo_url: values.logo_url || undefined,
      });

      if (!result.success) {
        setError(result.error || "Failed to update company");
        setIsSubmitting(false);
        return;
      }

      setOrg((prev) => (prev ? { ...prev, ...values } : prev));
    } catch {
      setError("An unexpected error occurred");
      setIsSubmitting(false);
    }
  };

  const { errors } = form.formState;

  if (!org) {
    return null;
  }

  return (
    <>
      {error && <AuthAlert>{error}</AuthAlert>}

      {!isOwner && (
        <Card className="p-6 rounded-lg border border-border bg-background">
          <p className="text-sm text-muted-foreground">
            You do not have owner permissions for this organization. Only
            owners can edit company details.
          </p>
        </Card>
      )}

      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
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
                disabled={!isOwner}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "name-error" : undefined}
              />
            </FormField>
            <FormField id="slug" label="Company slug" error={errors.slug?.message}>
              <Input
                id="slug"
                placeholder="e.g. acme-corp"
                {...form.register("slug")}
                disabled={!isOwner}
                aria-invalid={errors.slug ? true : undefined}
                aria-describedby={errors.slug ? "slug-error" : undefined}
              />
              {errors.slug && (
                <p id="slug-error" role="alert" className="text-xs text-error">
                  {errors.slug.message}
                </p>
              )}
            </FormField>
          </div>

          <FormField id="website" label="Website">
            <Input
              id="website"
              autoComplete="url"
              placeholder="https://acme.example.com"
              {...form.register("website")}
              disabled={!isOwner}
            />
          </FormField>

          <FormField id="description" label="Description">
            <textarea
              id="description"
              {...form.register("description")}
              className="flex w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
              rows={4}
              placeholder="What does your team build?"
              disabled={!isOwner}
            />
          </FormField>

          <div className="grid gap-4 md:grid-cols-3">
            <FormField id="industry" label="Industry">
              <Input
                id="industry"
                placeholder="e.g. AI, Fintech, Healthtech"
                {...form.register("industry")}
                disabled={!isOwner}
              />
            </FormField>
            <FormField id="company_size" label="Company size">
              <select
                id="company_size"
                {...form.register("company_size")}
                className="w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
                disabled={!isOwner}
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
                disabled={!isOwner}
              />
            </FormField>
          </div>

          <FormField id="logo_url" label="Logo URL">
            <Input
              id="logo_url"
              placeholder="https://example.com/logo.png"
              {...form.register("logo_url")}
              disabled={!isOwner}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Image uploads are not available in this milestone.
            </p>
          </FormField>

          <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="rounded-full bg-border px-2 py-0.5">
              Verification status: {org.verification_status}
            </span>
            <p className="text-xs">
              Verification status is controlled by the platform and cannot
              be changed by users.
            </p>
          </div>
        </Card>

        <div className="flex justify-between items-center pt-6 border-t border-border">
          <Button
            type="button"
            variant="secondary"
            onClick={() => redirect("/employer/company")}
          >
            Back to company
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting || !isOwner}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin size-4 mr-2" /> Saving…
              </>
            ) : (
              "Save changes"
            )}
          </Button>
        </div>
      </form>
    </>
  );
}