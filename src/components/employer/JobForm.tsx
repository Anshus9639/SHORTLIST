"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { useForm, useWatch, type UseFormReturn } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/shared/form-field";
import { AuthAlert } from "@/components/shared/auth-alert";
import {
  jobSchema,
  jobFormDefaults,
  type JobFormValues,
  type JobValues,
} from "@/lib/validation/job";
import {
  createJobDraft,
  publishJob,
  updateJob,
} from "@/lib/job/actions";
import { getActiveJobCategories } from "@/lib/job/categories";
import { getOrganizationMemberships } from "@/lib/organization/actions";

type JobForm = UseFormReturn<JobFormValues, unknown, JobValues>;
type ListField = "responsibilities" | "qualifications";

interface JobFormProps {
  mode: "create" | "edit";
  jobId?: string;
  initialValues?: JobValues;
}

export function JobForm({ mode, jobId, initialValues }: JobFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [organizations, setOrganizations] = React.useState<{ id: string; name: string; slug: string }[]>([]);
  const [categories, setCategories] = React.useState<{ id: string; name: string; slug: string }[]>([]);
  const [isLoadingOrgs, setIsLoadingOrgs] = React.useState(true);
  const [isLoadingCategories, setIsLoadingCategories] = React.useState(true);

  const form = useForm<JobFormValues, unknown, JobValues>({
    resolver: zodResolver(jobSchema),
    defaultValues: initialValues ?? jobFormDefaults,
  });

  React.useEffect(() => {
    async function loadData() {
      try {
        const [orgs, cats] = await Promise.all([
          getOrganizationMemberships(),
          getActiveJobCategories(),
        ]);
        setOrganizations(
          orgs.map((membership) => ({
            id: membership.organization_id,
            name: membership.organizations?.name || "",
            slug: membership.organizations?.slug || "",
          })),
        );
        setCategories(cats);
      } catch (loadError) {
        console.error("Failed to load job form data:", loadError);
      } finally {
        setIsLoadingOrgs(false);
        setIsLoadingCategories(false);
      }
    }
    loadData();
  }, []);

  const onSubmit = async (values: JobValues) => {
    setIsSubmitting(true);
    setError(null);

    try {
      if (mode === "create") {
        const result = await createJobDraft(values);
        if (!result.success || !result.jobId) {
          setError(result.error || "Failed to create job draft");
          setIsSubmitting(false);
          return;
        }

        if (values.status === "published") {
          const publishResult = await publishJob(result.jobId);
          if (!publishResult.success) {
            setError(
              publishResult.error ||
                "Draft saved, but publishing failed. You can publish it from the job page.",
            );
            router.push(`/employer/jobs/${result.jobId}`);
            return;
          }
        }

        router.push(`/employer/jobs/${result.jobId}`);
        router.refresh();
        return;
      }

      if (!jobId) {
        setError("Missing job id.");
        setIsSubmitting(false);
        return;
      }

      const result = await updateJob(jobId, values);
      if (!result.success) {
        setError(result.error || "Failed to update job");
        setIsSubmitting(false);
        return;
      }

      if (values.status === "published" && initialValues?.status === "draft") {
        const publishResult = await publishJob(jobId);
        if (!publishResult.success) {
          setError(
            publishResult.error ||
              "Changes saved, but publishing failed. You can publish it from the job page.",
          );
          router.push(`/employer/jobs/${jobId}`);
          return;
        }
      }

      router.push(`/employer/jobs/${jobId}`);
      router.refresh();
    } catch {
      setError("An unexpected error occurred");
      setIsSubmitting(false);
    }
  };

  const {
    register,
    handleSubmit: formHandleSubmit,
    setValue,
    formState: { errors },
  } = form;

  const title = useWatch({ control: form.control, name: "title" });
  const slug = useWatch({ control: form.control, name: "slug" });
  const status = useWatch({ control: form.control, name: "status" });

  React.useEffect(() => {
    if (title && !slug) {
      const generatedSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      setValue("slug", generatedSlug, { shouldValidate: true });
    }
  }, [title, slug, setValue]);

  if (isLoadingOrgs || isLoadingCategories) {
    return (
      <div className="h-[400px] w-full max-w-md animate-pulse rounded-2xl border border-border bg-surface/60" />
    );
  }

  if (organizations.length === 0) {
    return (
      <Card className="p-8 text-center">
        <h3 className="text-lg font-semibold">Create a company profile first</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          You need an employer company profile before you can post a job.
        </p>
        <Button asChild className="mt-4">
          <Link href="/employer/onboarding">Create company profile</Link>
        </Button>
      </Card>
    );
  }

  return (
    <form onSubmit={formHandleSubmit(onSubmit)} className="space-y-8">
      {error && <AuthAlert>{error}</AuthAlert>}

      <Card className="p-6">
        <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">
          Section 1 of 7
        </h2>
        <h3 className="text-lg font-semibold mb-4">Basic information</h3>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            id="organization_id"
            label="Organization"
            error={errors.organization_id?.message}
          >
            <Select
              id="organization_id"
              {...register("organization_id")}
              disabled={mode === "edit" || organizations.length <= 1}
            >
              {organizations.map((organization) => (
                <option key={organization.id} value={organization.id}>
                  {organization.name}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField id="category_id" label="Category" error={errors.category_id?.message}>
            <Select id="category_id" {...register("category_id")}>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <FormField id="title" label="Job title" error={errors.title?.message}>
          <Input
            id="title"
            autoComplete="off"
            placeholder="e.g. Senior React Engineer"
            {...register("title")}
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? "title-error" : undefined}
          />
        </FormField>

        <FormField id="slug" label="Slug" error={errors.slug?.message}>
          <Input
            id="slug"
            placeholder="e.g. senior-react-engineer"
            {...register("slug")}
            aria-invalid={errors.slug ? true : undefined}
            aria-describedby={errors.slug ? "slug-error" : undefined}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Used in the job URL. Auto-generated from title.
          </p>
        </FormField>

        <FormField id="summary" label="Short summary">
          <textarea
            id="summary"
            {...register("summary")}
            className="flex w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
            rows={3}
            placeholder="A brief summary for job cards and search results."
          />
        </FormField>

        <FormField
          id="description"
          label="Full description"
          error={errors.description?.message}
        >
          <textarea
            id="description"
            {...register("description")}
            className="flex w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
            rows={8}
            placeholder="Describe the role, team, and what the candidate will work on..."
          />
        </FormField>
      </Card>

      <Card className="p-6">
        <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">
          Section 2 of 7
        </h2>
        <h3 className="text-lg font-semibold mb-4">Responsibilities & qualifications</h3>
        <ResponsibilitiesQualificationsForm form={form} />
      </Card>

      <Card className="p-6">
        <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">
          Section 3 of 7
        </h2>
        <h3 className="text-lg font-semibold mb-4">Technical skills</h3>
        <p className="text-sm text-muted-foreground">
          Technical skills are managed from the job details page after the listing
          is created.
        </p>
      </Card>

      <Card className="p-6">
        <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">
          Section 4 of 7
        </h2>
        <h3 className="text-lg font-semibold mb-4">Role details</h3>

        <div className="grid gap-4 md:grid-cols-3">
          <FormField id="employment_type" label="Employment type" error={errors.employment_type?.message}>
            <Select id="employment_type" {...register("employment_type")}>
              <option value="full_time">Full-time</option>
              <option value="part_time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
              <option value="freelance">Freelance</option>
            </Select>
          </FormField>

          <FormField id="experience_level" label="Experience level" error={errors.experience_level?.message}>
            <Select id="experience_level" {...register("experience_level")}>
              <option value="fresher">Fresher</option>
              <option value="entry">Entry</option>
              <option value="junior">Junior</option>
              <option value="mid">Mid</option>
              <option value="senior">Senior</option>
              <option value="lead">Lead</option>
            </Select>
          </FormField>

          <FormField id="openings" label="Number of openings" error={errors.openings?.message}>
            <Input
              id="openings"
              type="number"
              min="1"
              {...register("openings", { valueAsNumber: true })}
            />
          </FormField>
        </div>

        <div className="grid gap-4 md:grid-cols-2 mt-4">
          <FormField id="min_experience_years" label="Minimum experience (years)" error={errors.min_experience_years?.message}>
            <Input
              id="min_experience_years"
              type="number"
              min="0"
              step="0.5"
              {...register("min_experience_years", { valueAsNumber: true })}
            />
          </FormField>
          <FormField id="max_experience_years" label="Maximum experience (years)" error={errors.max_experience_years?.message}>
            <Input
              id="max_experience_years"
              type="number"
              min="0"
              step="0.5"
              {...register("max_experience_years", { valueAsNumber: true })}
            />
          </FormField>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">
          Section 5 of 7
        </h2>
        <h3 className="text-lg font-semibold mb-4">Location & workplace</h3>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField id="workplace_type" label="Workplace type" error={errors.workplace_type?.message}>
            <Select id="workplace_type" {...register("workplace_type")}>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">On-site</option>
            </Select>
          </FormField>

          <FormField id="remote_scope" label="Remote scope" error={errors.remote_scope?.message}>
            <Select id="remote_scope" {...register("remote_scope")}>
              <option value="worldwide">Worldwide</option>
              <option value="country">Specific country</option>
              <option value="selected_countries">Selected countries</option>
              <option value="location_specific">Location specific</option>
            </Select>
          </FormField>
        </div>

        <div className="grid gap-4 md:grid-cols-3 mt-4">
          <FormField id="location_city" label="City">
            <Input id="location_city" placeholder="e.g. San Francisco" {...register("location_city")} />
          </FormField>
          <FormField id="location_region" label="Region/State">
            <Input id="location_region" placeholder="e.g. CA" {...register("location_region")} />
          </FormField>
          <FormField id="country_code" label="Country" error={errors.country_code?.message}>
            <Input id="country_code" placeholder="e.g. US" maxLength={2} {...register("country_code")} />
          </FormField>
        </div>

        <FormField id="eligible_country_codes" label="Eligible countries (for selected countries scope)">
          <Input
            id="eligible_country_codes"
            placeholder="US, CA, GB (comma-separated)"
            {...register("eligible_country_codes")}
            onBlur={(event) => {
              const value = event.target.value
                .split(",")
                .map((code) => code.trim().toUpperCase())
                .filter(Boolean);
              setValue("eligible_country_codes", value, { shouldValidate: true });
            }}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Comma-separated 2-letter country codes. Only used when remote scope is
            &quot;Selected countries&quot;.
          </p>
        </FormField>
      </Card>

      <Card className="p-6">
        <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">
          Section 6 of 7
        </h2>
        <h3 className="text-lg font-semibold mb-4">Compensation</h3>

        <div className="grid gap-4 md:grid-cols-3">
          <FormField id="compensation_min" label="Minimum compensation" error={errors.compensation_min?.message}>
            <Input
              id="compensation_min"
              type="number"
              min="0"
              step="1000"
              placeholder="e.g. 120000"
              {...register("compensation_min", { valueAsNumber: true })}
            />
          </FormField>
          <FormField id="compensation_max" label="Maximum compensation" error={errors.compensation_max?.message}>
            <Input
              id="compensation_max"
              type="number"
              min="0"
              step="1000"
              placeholder="e.g. 180000"
              {...register("compensation_max", { valueAsNumber: true })}
            />
          </FormField>
          <FormField id="compensation_currency" label="Currency" error={errors.compensation_currency?.message}>
            <Input id="compensation_currency" placeholder="USD" maxLength={3} {...register("compensation_currency")} />
          </FormField>
        </div>

        <div className="grid gap-4 md:grid-cols-2 mt-4">
          <FormField id="compensation_period" label="Pay period" error={errors.compensation_period?.message}>
            <Select id="compensation_period" {...register("compensation_period")}>
              <option value="yearly">Yearly</option>
              <option value="monthly">Monthly</option>
              <option value="weekly">Weekly</option>
              <option value="hourly">Hourly</option>
              <option value="fixed_contract">Fixed contract</option>
            </Select>
          </FormField>
          <FormField id="show_compensation" label="Show compensation in listing">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                {...register("show_compensation")}
                className="size-4 rounded border-border text-accent focus-visible:ring-2 focus-visible:ring-ring/70"
              />
              <span className="text-sm">Display compensation range in the job listing</span>
            </label>
          </FormField>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">
          Section 7 of 7
        </h2>
        <h3 className="text-lg font-semibold mb-4">Deadline & review</h3>

        <FormField id="application_deadline" label="Application deadline" error={errors.application_deadline?.message}>
          <Input id="application_deadline" type="date" {...register("application_deadline")} />
          <p className="mt-1 text-xs text-muted-foreground">
            Optional. Leave empty for no deadline.
          </p>
        </FormField>

        <div className="flex flex-wrap justify-between items-center gap-3 pt-6 border-t border-border mt-8">
          <Button
            type="button"
            variant="secondary"
            onClick={() => router.push("/employer/jobs")}
          >
            Back to listings
          </Button>
          <div className="flex flex-wrap gap-3">
            <Button
              type="submit"
              variant="secondary"
              disabled={isSubmitting}
              onClick={() => {
                if (mode === "create") {
                  setValue("status", "draft", { shouldValidate: true });
                }
              }}
            >
              {mode === "create" ? "Save as draft" : "Save changes"}
            </Button>
            {status !== "published" && status !== "paused" && (
              <Button
                type="button"
                variant="secondary"
                disabled={isSubmitting}
                onClick={() => {
                  setValue("status", "published", { shouldValidate: true });
                  void formHandleSubmit(onSubmit)();
                }}
              >
                Save &amp; publish
              </Button>
            )}
          </div>
        </div>
      </Card>
    </form>
  );
}

function ResponsibilitiesQualificationsForm({ form }: { form: JobForm }) {
  const responsibilities =
    useWatch({ control: form.control, name: "responsibilities" }) ?? [];
  const qualifications =
    useWatch({ control: form.control, name: "qualifications" }) ?? [];

  const getList = (field: ListField): string[] =>
    field === "responsibilities"
      ? form.getValues("responsibilities") ?? []
      : form.getValues("qualifications") ?? [];

  const setList = (field: ListField, next: string[]) => {
    if (field === "responsibilities") {
      form.setValue("responsibilities", next, { shouldDirty: true });
    } else {
      form.setValue("qualifications", next, { shouldDirty: true });
    }
  };

  const updateItem = (field: ListField, index: number, value: string) => {
    const next = [...getList(field)];
    next[index] = value;
    setList(field, next);
  };

  const addItem = (field: ListField) => {
    setList(field, [...getList(field), ""]);
  };

  const removeItem = (field: ListField, index: number) => {
    setList(
      field,
      getList(field).filter((_, itemIndex) => itemIndex !== index),
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h4 className="font-medium mb-3">Key responsibilities</h4>
        <div className="space-y-2">
          {responsibilities.map((responsibility, index) => (
            <div key={index} className="flex gap-2">
              <input
                value={responsibility}
                onChange={(event) =>
                  updateItem("responsibilities", index, event.target.value)
                }
                aria-label={`Responsibility ${index + 1}`}
                className="flex-1 rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
                placeholder="e.g. Design and implement scalable frontend architecture"
              />
              <button
                type="button"
                onClick={() => removeItem("responsibilities", index)}
                className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Remove responsibility"
              >
                <X className="size-4" />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => addItem("responsibilities")}
          className="w-full rounded-sm text-xs font-semibold text-accent transition-colors outline-none hover:text-accent/80 focus-visible:ring-2 focus-visible:ring-ring/70"
        >
          Add responsibility
        </button>
      </div>

      <div className="mt-6">
        <h4 className="font-medium mb-3">Required qualifications</h4>
        <div className="space-y-2">
          {qualifications.map((qualification, index) => (
            <div key={index} className="flex gap-2">
              <input
                value={qualification}
                onChange={(event) =>
                  updateItem("qualifications", index, event.target.value)
                }
                aria-label={`Qualification ${index + 1}`}
                className="flex-1 rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
                placeholder="e.g. 5+ years of React experience"
              />
              <button
                type="button"
                onClick={() => removeItem("qualifications", index)}
                className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Remove qualification"
              >
                <X className="size-4" />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => addItem("qualifications")}
          className="w-full rounded-sm text-xs font-semibold text-accent transition-colors outline-none hover:text-accent/80 focus-visible:ring-2 focus-visible:ring-ring/70"
        >
          Add qualification
        </button>
      </div>
    </div>
  );
}
