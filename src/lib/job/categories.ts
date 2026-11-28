"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import { jobCategorySchema, type JobCategoryValues } from "@/lib/validation/job";

/**
 * Get all active job categories.
 */
export async function getActiveJobCategories(): Promise<Database["public"]["Tables"]["job_categories"]["Row"][]> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("job_categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  return data ?? [];
}

/**
 * Get job categories with hierarchy (parents and children).
 */
export async function getJobCategoryTree(): Promise<{
  parents: Database["public"]["Tables"]["job_categories"]["Row"][];
  children: Record<string, Database["public"]["Tables"]["job_categories"]["Row"][]>;
}> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("job_categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  const categories = data ?? [];
  const parents = categories.filter((c) => c.parent_id === null);
  const children: Record<string, Database["public"]["Tables"]["job_categories"]["Row"][]> = {};

  for (const category of categories) {
    if (category.parent_id) {
      if (!children[category.parent_id]) {
        children[category.parent_id] = [];
      }
      children[category.parent_id].push(category);
    }
  }

  return { parents, children };
}

/**
 * Get a single category by ID.
 */
export async function getJobCategoryById(id: string): Promise<Database["public"]["Tables"]["job_categories"]["Row"] | null> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("job_categories")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return data ?? null;
}

/**
 * Get a category by slug.
 */
export async function getJobCategoryBySlug(slug: string): Promise<Database["public"]["Tables"]["job_categories"]["Row"] | null> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("job_categories")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  return data ?? null;
}

/**
 * Create a new job category (admin only).
 */
export async function createJobCategory(input: JobCategoryValues): Promise<{
  success: boolean;
  categoryId?: string;
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  // TODO: Add admin check here
  // For now, only allow if user is a platform admin
  // In the future, add a proper admin role check

  const parsed = jobCategorySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  const data = parsed.data;

  const { data: category, error } = await supabase
    .from("job_categories")
    .insert({
      name: data.name,
      slug: data.slug,
      description: data.description,
      parent_id: data.parent_id,
      sort_order: data.sort_order,
      is_active: data.is_active,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return { success: false, error: "A category with this slug already exists." };
    }
    console.error("Error creating job category:", error);
    return { success: false, error: "Failed to create category" };
  }

  return { success: true, categoryId: category.id };
}

/**
 * Update a job category (admin only).
 */
export async function updateJobCategory(
  id: string,
  input: Partial<JobCategoryValues>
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

  // TODO: Add admin check here

  const parsed = jobCategorySchema.partial().safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  const { error } = await supabase
    .from("job_categories")
    .update(parsed.data)
    .eq("id", id);

  if (error) {
    console.error("Error updating job category:", error);
    return { success: false, error: "Failed to update category" };
  }

  return { success: true };
}

/**
 * Delete a job category (admin only).
 */
export async function deleteJobCategory(id: string): Promise<{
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

  // TODO: Add admin check here

  // Check if category has children
  const { data: children } = await supabase
    .from("job_categories")
    .select("id")
    .eq("parent_id", id)
    .limit(1);

  if (children && children.length > 0) {
    return { success: false, error: "Cannot delete category with child categories." };
  }

  // Check if category has jobs
  const { data: jobs } = await supabase
    .from("jobs")
    .select("id")
    .eq("category_id", id)
    .limit(1);

  if (jobs && jobs.length > 0) {
    return { success: false, error: "Cannot delete category with associated jobs." };
  }

  const { error } = await supabase
    .from("job_categories")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting job category:", error);
    return { success: false, error: "Failed to delete category" };
  }

  return { success: true };
}