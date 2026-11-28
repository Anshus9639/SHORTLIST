"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type JobRow = Database["public"]["Tables"]["jobs"]["Row"];
type OrganizationRow = Database["public"]["Tables"]["organizations"]["Row"];

/**
 * Columns that are safe to expose publicly. `created_by` is deliberately
 * excluded so public company pages never reveal an employer's user id.
 */
type OrganizationPublic = Pick<
  OrganizationRow,
  | "id"
  | "name"
  | "slug"
  | "website"
  | "description"
  | "logo_url"
  | "industry"
  | "company_size"
  | "headquarters"
  | "verification_status"
  | "created_at"
  | "updated_at"
>;

type JobCategoryPartial = Pick<
  Database["public"]["Tables"]["job_categories"]["Row"],
  "id" | "name" | "slug"
>;

const PUBLIC_ORGANIZATION_COLUMNS =
  "id, name, slug, website, description, logo_url, industry, company_size, headquarters, verification_status, created_at, updated_at";

/**
 * Get public companies with published jobs.
 */
export async function getPublicCompanies(): Promise<{
  companies: (OrganizationPublic & { job_count: number })[];
}> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("organizations")
    .select(`${PUBLIC_ORGANIZATION_COLUMNS}, jobs!inner(id, status, application_deadline)`)
    .eq("jobs.status", "published")
    .or("jobs.application_deadline.is.null,jobs.application_deadline.gte." + new Date().toISOString().split("T")[0]);

  const companies = (data ?? []).map((org) => {
    const { jobs, ...company } = org;
    return { ...company, job_count: jobs.length };
  });

  return {
    companies: companies.sort((a, b) => b.job_count - a.job_count),
  };
}

/**
 * Get a public company by slug with its published jobs.
 */
export async function getPublicCompanyBySlug(slug: string): Promise<{
  company: (OrganizationPublic & { jobs: (JobRow & { category: JobCategoryPartial | null })[] }) | null;
}> {
  const supabase = await createClient();

  const { data: company } = await supabase
    .from("organizations")
    .select(PUBLIC_ORGANIZATION_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();

  if (!company) {
    return { company: null };
  }

  // Check if company has published jobs
  const { data: jobs } = await supabase
    .from("jobs")
    .select("*, job_categories!inner(id, name, slug)")
    .eq("organization_id", company.id)
    .eq("status", "published")
    .or("application_deadline.is.null,application_deadline.gte." + new Date().toISOString().split("T")[0])
    .order("published_at", { ascending: false });

  if (!jobs || jobs.length === 0) {
    return { company: null };
  }

  return {
    company: {
      ...company,
      jobs: jobs.map((job) => ({
        ...job,
        category: job.job_categories,
      })),
    },
  };
}

/**
 * Get a company by ID (for employer workspace).
 */
export async function getCompanyById(id: string): Promise<{
  company: Database["public"]["Tables"]["organizations"]["Row"] | null;
}> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return { company: data ?? null };
}

/**
 * Get company with all jobs (for employer workspace).
 */
export async function getCompanyWithJobs(id: string): Promise<{
  company: Database["public"]["Tables"]["organizations"]["Row"] | null;
}> {
  const supabase = await createClient();

  const { data: company } = await supabase
    .from("organizations")
    .select("*, jobs(*)")
    .eq("id", id)
    .maybeSingle();

  return { company: company ?? null };
}