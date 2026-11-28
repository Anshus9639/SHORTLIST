"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import { jobSchema, type JobValues } from "@/lib/validation/job";

type JobRow = Database["public"]["Tables"]["jobs"]["Row"];
type JobInsert = Database["public"]["Tables"]["jobs"]["Insert"];

// Partial types for joined queries that don't select all fields
type JobCategoryPartial = Pick<
  Database["public"]["Tables"]["job_categories"]["Row"],
  "id" | "name" | "slug"
>;
type OrganizationPartial = Pick<
  Database["public"]["Tables"]["organizations"]["Row"],
  "id" | "name" | "slug" | "logo_url" | "verification_status" | "company_size"
>;

/**
 * Create a new job draft for the current user's organization.
 */
export async function createJobDraft(input: JobValues): Promise<{
  success: boolean;
  jobId?: string;
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  // Validate input
  const parsed = jobSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  const data = parsed.data;

  // Verify user can create jobs for this organization
  const { data: membership } = await supabase
    .from("organization_members")
    .select("role")
    .eq("organization_id", data.organization_id)
    .eq("user_id", user.id)
    .eq("status", "active")
    .single();

  if (!membership || !["owner", "recruiter"].includes(membership.role)) {
    return { success: false, error: "You don't have permission to create jobs for this organization." };
  }

  // Generate slug from title if not provided
  let slug = data.slug;
  if (!slug) {
    slug = data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  // Ensure slug is unique
  const { data: existingJob } = await supabase
    .from("jobs")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (existingJob) {
    slug = `${slug}-${Date.now().toString(36)}`;
  }

  const jobData: JobInsert = {
    organization_id: data.organization_id,
    created_by: user.id,
    category_id: data.category_id,
    title: data.title,
    slug,
    summary: data.summary,
    description: data.description,
    responsibilities: data.responsibilities,
    qualifications: data.qualifications,
    employment_type: data.employment_type,
    workplace_type: data.workplace_type,
    experience_level: data.experience_level,
    min_experience_years: data.min_experience_years ?? null,
    max_experience_years: data.max_experience_years ?? null,
    location_city: data.location_city ?? null,
    location_region: data.location_region ?? null,
    country_code: data.country_code ?? null,
    remote_scope: data.remote_scope ?? "worldwide",
    eligible_country_codes: data.eligible_country_codes ?? [],
    compensation_min: data.compensation_min ?? null,
    compensation_max: data.compensation_max ?? null,
    compensation_currency: data.compensation_currency ?? "USD",
    compensation_period: data.compensation_period ?? null,
    show_compensation: data.show_compensation ?? true,
    openings: data.openings ?? 1,
    application_deadline: data.application_deadline ?? null,
    status: "draft",
  };

  const { data: job, error } = await supabase
    .from("jobs")
    .insert(jobData)
    .select("id")
    .single();

  if (error) {
    console.error("Error creating job:", error);
    return { success: false, error: "Failed to create job draft" };
  }

  return { success: true, jobId: job.id };
}

type JobLifecycleRpc =
  | "publish_job"
  | "pause_job"
  | "close_job"
  | "archive_job"
  | "reopen_job";

async function runJobLifecycleRpc(
  rpc: JobLifecycleRpc,
  jobId: string,
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const { error } = await supabase.rpc(rpc, { p_job_id: jobId });

  if (error) {
    console.error(`Error running ${rpc}:`, error);
    return { success: false, error: error.message || "Job update failed" };
  }

  return { success: true };
}

export async function publishJob(jobId: string) {
  return runJobLifecycleRpc("publish_job", jobId);
}

export async function pauseJob(jobId: string) {
  return runJobLifecycleRpc("pause_job", jobId);
}

export async function closeJob(jobId: string) {
  return runJobLifecycleRpc("close_job", jobId);
}

export async function archiveJob(jobId: string) {
  return runJobLifecycleRpc("archive_job", jobId);
}

export async function reopenJob(jobId: string) {
  return runJobLifecycleRpc("reopen_job", jobId);
}

/**
 * Update an existing job. Status transitions are intentionally excluded and
 * must go through the lifecycle RPCs.
 */
export async function updateJob(
  jobId: string,
  input: Partial<JobValues>,
): Promise<{
  success: boolean;
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const { data: job, error: jobError } = await supabase
    .from("jobs")
    .select("organization_id, created_by, status")
    .eq("id", jobId)
    .single();

  if (jobError || !job) {
    return { success: false, error: "Job not found" };
  }

  if (!["draft", "published", "paused"].includes(job.status)) {
    return { success: false, error: "Closed or archived jobs cannot be edited." };
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("role")
    .eq("organization_id", job.organization_id)
    .eq("user_id", user.id)
    .eq("status", "active")
    .single();

  if (!membership || !["owner", "recruiter"].includes(membership.role)) {
    return { success: false, error: "You don't have permission to edit jobs for this organization." };
  }

  const parsed = jobSchema.partial().safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  const data = parsed.data;

  if (data.slug) {
    const { data: existingJob } = await supabase
      .from("jobs")
      .select("id")
      .eq("slug", data.slug)
      .neq("id", jobId)
      .maybeSingle();

    if (existingJob) {
      return { success: false, error: "A job with this slug already exists." };
    }
  }

  const updateData: Partial<Database["public"]["Tables"]["jobs"]["Update"]> = {};

  if (data.category_id !== undefined) updateData.category_id = data.category_id;
  if (data.title !== undefined) updateData.title = data.title;
  if (data.slug !== undefined) updateData.slug = data.slug;
  if (data.summary !== undefined) updateData.summary = data.summary;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.responsibilities !== undefined) updateData.responsibilities = data.responsibilities;
  if (data.qualifications !== undefined) updateData.qualifications = data.qualifications;
  if (data.employment_type !== undefined) updateData.employment_type = data.employment_type;
  if (data.workplace_type !== undefined) updateData.workplace_type = data.workplace_type;
  if (data.experience_level !== undefined) updateData.experience_level = data.experience_level;
  if (data.min_experience_years !== undefined) updateData.min_experience_years = data.min_experience_years;
  if (data.max_experience_years !== undefined) updateData.max_experience_years = data.max_experience_years;
  if (data.location_city !== undefined) updateData.location_city = data.location_city;
  if (data.location_region !== undefined) updateData.location_region = data.location_region;
  if (data.country_code !== undefined) updateData.country_code = data.country_code;
  if (data.remote_scope !== undefined) updateData.remote_scope = data.remote_scope;
  if (data.eligible_country_codes !== undefined) updateData.eligible_country_codes = data.eligible_country_codes;
  if (data.compensation_min !== undefined) updateData.compensation_min = data.compensation_min;
  if (data.compensation_max !== undefined) updateData.compensation_max = data.compensation_max;
  if (data.compensation_currency !== undefined) updateData.compensation_currency = data.compensation_currency;
  if (data.compensation_period !== undefined) updateData.compensation_period = data.compensation_period;
  if (data.show_compensation !== undefined) updateData.show_compensation = data.show_compensation;
  if (data.openings !== undefined) updateData.openings = data.openings;
  if (data.application_deadline !== undefined) updateData.application_deadline = data.application_deadline;

  const { error } = await supabase
    .from("jobs")
    .update(updateData)
    .eq("id", jobId);

  if (error) {
    console.error("Error updating job:", error);
    return { success: false, error: "Failed to update job" };
  }

  return { success: true };
}

/**
 * Get a job for the employer workspace, verifying organization membership.
 */
export async function getJobForEmployer(jobId: string): Promise<{
  job: (JobRow & { category: JobCategoryPartial | null }) | null;
  skills: Database["public"]["Tables"]["job_skills"]["Row"][];
  role: "owner" | "recruiter" | "hiring_manager" | null;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { job: null, skills: [], role: null };
  }

  const { data: job, error } = await supabase
    .from("jobs")
    .select("*, job_categories!inner(id, name, slug)")
    .eq("id", jobId)
    .maybeSingle();

  if (error || !job) {
    return { job: null, skills: [], role: null };
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("role")
    .eq("organization_id", job.organization_id)
    .eq("user_id", user.id)
    .eq("status", "active")
    .maybeSingle();

  if (
    !membership ||
    !["owner", "recruiter", "hiring_manager"].includes(membership.role)
  ) {
    return { job: null, skills: [], role: null };
  }

  const { data: skills } = await supabase
    .from("job_skills")
    .select("*")
    .eq("job_id", jobId)
    .order("requirement_type", { ascending: false })
    .order("skill_name", { ascending: true });

  return {
    job: { ...job, category: job.job_categories },
    skills: skills ?? [],
    role: membership.role,
  };
}

/**
 * Get all jobs for the current user's organizations (employer view).
 */
export async function getEmployerJobs(filters?: {
  status?: JobRow["status"];
  category_id?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<{
  jobs: (JobRow & { category: JobCategoryPartial | null })[];
  total: number;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { jobs: [], total: 0 };
  }

  // Get user's organization memberships
  const { data: memberships } = await supabase
    .from("organization_members")
    .select("organization_id")
    .eq("user_id", user.id)
    .eq("status", "active");

  if (!memberships || memberships.length === 0) {
    return { jobs: [], total: 0 };
  }

  const orgIds = memberships.map((m) => m.organization_id);

  let query = supabase
    .from("jobs")
    .select("*, job_categories!inner(id, name, slug)", { count: "exact" })
    .in("organization_id", orgIds)
    .order("updated_at", { ascending: false });

  if (filters?.status) {
    query = query.eq("status", filters.status);
  }

  if (filters?.category_id) {
    query = query.eq("category_id", filters.category_id);
  }

  if (filters?.search) {
    query = query.textSearch("search_vector", filters.search, {
      type: "websearch",
    });
  }

  if (filters?.offset !== undefined) {
    const limit = filters.limit ?? 12;
    query = query.range(filters.offset, filters.offset + limit - 1);
  } else if (filters?.limit) {
    query = query.limit(filters.limit);
  }

  const { data: jobs, count, error } = await query;

  if (error) {
    console.error("Error fetching employer jobs:", error);
    return { jobs: [], total: 0 };
  }

  return {
    jobs: (jobs ?? []).map((job) => ({
      ...job,
      category: job.job_categories,
    })),
    total: count ?? 0,
  };
}

/**
 * Get published jobs for public marketplace.
 */
export async function getPublishedJobs(filters?: {
  category_id?: string;
  search?: string;
  workplace_type?: JobRow["workplace_type"];
  experience_level?: JobRow["experience_level"];
  employment_type?: JobRow["employment_type"];
  min_compensation?: number;
  max_compensation?: number;
  location?: string;
  remote_scope?: JobRow["remote_scope"];
  sort?: "recent" | "compensation_desc" | "compensation_asc" | "relevance";
  limit?: number;
  offset?: number;
}): Promise<{
  jobs: (JobRow & {
    category: JobCategoryPartial | null;
    organization: OrganizationPartial | null;
  })[];
  total: number;
}> {
  const supabase = await createClient();

  let query = supabase
    .from("jobs")
    .select(
      "*, job_categories!inner(id, name, slug), organizations!inner(id, name, slug, logo_url, verification_status, company_size)",
      { count: "exact" }
    )
    .eq("status", "published")
    .or("application_deadline.is.null,application_deadline.gte." + new Date().toISOString().split("T")[0])
    .order("published_at", { ascending: false });

  if (filters?.category_id) {
    query = query.eq("category_id", filters.category_id);
  }

  if (filters?.search) {
    query = query.textSearch("search_vector", filters.search, {
      type: "websearch",
    });
  }

  if (filters?.workplace_type) {
    query = query.eq("workplace_type", filters.workplace_type);
  }

  if (filters?.experience_level) {
    query = query.eq("experience_level", filters.experience_level);
  }

  if (filters?.employment_type) {
    query = query.eq("employment_type", filters.employment_type);
  }

  if (filters?.min_compensation !== undefined) {
    query = query.gte("compensation_min", filters.min_compensation);
  }

  if (filters?.max_compensation !== undefined) {
    query = query.lte("compensation_max", filters.max_compensation);
  }

  if (filters?.remote_scope) {
    query = query.eq("remote_scope", filters.remote_scope);
  }

  // Apply sorting
  switch (filters?.sort) {
    case "compensation_desc":
      query = query.order("compensation_max", { ascending: false });
      break;
    case "compensation_asc":
      query = query.order("compensation_min", { ascending: true });
      break;
    case "relevance":
      // Default is published_at desc (most recent)
      break;
    case "recent":
    default:
      query = query.order("published_at", { ascending: false });
      break;
  }

  if (filters?.offset !== undefined) {
    const limit = filters.limit ?? 12;
    query = query.range(filters.offset, filters.offset + limit - 1);
  } else if (filters?.limit) {
    query = query.limit(filters.limit);
  }

  const { data: jobs, count, error } = await query;

  if (error) {
    console.error("Error fetching published jobs:", error);
    return { jobs: [], total: 0 };
  }

  return {
    jobs: (jobs ?? []).map((job) => ({
      ...job,
      category: job.job_categories,
      organization: job.organizations,
    })),
    total: count ?? 0,
  };
}

/**
 * Get a published job by slug for public viewing.
 */
export async function getPublishedJobBySlug(slug: string): Promise<{
  job: (Database["public"]["Tables"]["jobs"]["Row"] & {
    category: Database["public"]["Tables"]["job_categories"]["Row"] | null;
    organization: Database["public"]["Tables"]["organizations"]["Row"] | null;
    skills: Database["public"]["Tables"]["job_skills"]["Row"][];
  }) | null;
}> {
  const supabase = await createClient();

  const { data: job } = await supabase
    .from("jobs")
    .select("*, job_categories!inner(*), organizations!inner(*)")
    .eq("slug", slug)
    .eq("status", "published")
    .or("application_deadline.is.null,application_deadline.gte." + new Date().toISOString().split("T")[0])
    .maybeSingle();

  if (!job) {
    return { job: null };
  }

  const { data: skills } = await supabase
    .from("job_skills")
    .select("*")
    .eq("job_id", job.id)
    .order("requirement_type", { ascending: false });

  return {
    job: {
      ...job,
      category: job.job_categories,
      organization: job.organizations,
      skills: skills ?? [],
    },
  };
}
