import { z } from "zod";

// ============================================================================
// Job Category schema
// ============================================================================

const categoryNameField = z
  .string()
  .trim()
  .min(1, "Category name is required.")
  .max(100, "Category name is too long.");

const categorySlugField = z
  .string()
  .trim()
  .min(1, "Category slug is required.")
  .max(100, "Slug is too long.")
  .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only.");

export const jobCategorySchema = z.object({
  name: categoryNameField,
  slug: categorySlugField,
  description: z.string().trim().max(500, "Description is too long.").optional(),
  parent_id: z.string().uuid().optional(),
  sort_order: z.number().int().nonnegative().default(0),
  is_active: z.boolean().default(true),
});

export type JobCategoryValues = z.infer<typeof jobCategorySchema>;

export const jobCategoryFormDefaults: JobCategoryValues = {
  name: "",
  slug: "",
  description: undefined,
  parent_id: undefined,
  sort_order: 0,
  is_active: true,
};

// ============================================================================
// Job Skill schema
// ============================================================================

const requirementTypeField = z.enum(["required", "preferred"], "Select a requirement type.");

export const jobSkillSchema = z.object({
  skill_name: z.string().trim().min(1, "Enter a skill name.").max(100, "Skill name is too long."),
  normalized_name: z.string().optional(),
  requirement_type: requirementTypeField,
});

export type JobSkillValues = z.infer<typeof jobSkillSchema>;

export const jobSkillFormDefaults: JobSkillValues = {
  skill_name: "",
  normalized_name: "",
  requirement_type: "required",
};

// ============================================================================
// Job schema
// ============================================================================

const jobTitleField = z
  .string()
  .trim()
  .min(2, "Job title is too short.")
  .max(150, "Job title is too long.");

const jobSlugField = z
  .string()
  .trim()
  .min(2, "Slug is too short.")
  .max(150, "Slug is too long.")
  .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only.");

const summaryField = z
  .string()
  .trim()
  .max(300, "Summary is too long.")
  .optional();

const descriptionField = z
  .string()
  .trim()
  .min(50, "Description is too short. Provide at least 50 characters.")
  .max(10000, "Description is too long.");

const responsibilitiesField = z.array(z.string().trim().max(500));
const qualificationsField = z.array(z.string().trim().max(500));

const employmentTypeField = z.enum(
  ["full_time", "part_time", "contract", "internship", "freelance"],
  "Select an employment type."
);

const workplaceTypeField = z.enum(["remote", "hybrid", "onsite"], "Select a workplace type.");

const experienceLevelField = z.enum(
  ["fresher", "entry", "junior", "mid", "senior", "lead"],
  "Select an experience level."
);

const remoteScopeField = z.enum(
  ["location_specific", "country", "selected_countries", "worldwide"],
  "Select a remote scope."
);

const compensationCurrencyField = z
  .string()
  .trim()
  .max(3, "Use a 3-letter currency code.")
  .regex(/^[A-Z]{3}$/, "Use a valid 3-letter currency code (e.g., USD).")
  .optional();

const compensationPeriodField = z.enum(
  ["hourly", "weekly", "monthly", "yearly", "fixed_contract"],
  "Select a compensation period."
);

const countryCodeField = z
  .string()
  .trim()
  .max(2, "Use a 2-letter country code.")
  .regex(/^[A-Z]{2}$/, "Use a valid 2-letter country code.")
  .optional();

const openingsField = z
  .number()
  .int()
  .positive("Openings must be positive.")
  .default(1);

const compensationMinField = z
  .number()
  .nonnegative("Compensation cannot be negative.")
  .optional();

const compensationMaxField = z
  .number()
  .nonnegative("Compensation cannot be negative.")
  .optional();

const experienceYearsField = z
  .number()
  .nonnegative("Experience years cannot be negative.")
  .optional();

const applicationDeadlineField = z
  .string()
  .trim()
  .refine((val) => val === "" || /^\d{4}-\d{2}-\d{2}$/.test(val), {
    message: "Invalid date format. Use YYYY-MM-DD.",
  })
  .optional()
  .transform((val) => (val === "" ? undefined : val));

const jobStatusField = z.enum(
  ["draft", "published", "paused", "closed", "archived"],
  "Select a status."
);

export const jobSchema = z
  .object({
    organization_id: z.string().uuid("Invalid organization."),
    category_id: z.string().uuid("Select a category."),
    title: jobTitleField,
    slug: jobSlugField,
    summary: summaryField,
    description: descriptionField,
    responsibilities: responsibilitiesField,
    qualifications: qualificationsField,
    employment_type: employmentTypeField,
    workplace_type: workplaceTypeField,
    experience_level: experienceLevelField,
    min_experience_years: experienceYearsField,
    max_experience_years: experienceYearsField,
    location_city: z.string().trim().max(100).optional(),
    location_region: z.string().trim().max(100).optional(),
    country_code: countryCodeField,
    remote_scope: remoteScopeField,
    eligible_country_codes: z.array(z.string().trim().max(2)).default([]),
    compensation_min: compensationMinField,
    compensation_max: compensationMaxField,
    compensation_currency: compensationCurrencyField,
    compensation_period: compensationPeriodField.optional(),
    show_compensation: z.boolean().default(true),
    openings: openingsField,
    application_deadline: applicationDeadlineField,
    status: jobStatusField.default("draft"),
  })
  .refine(
    (data) => {
      if (data.compensation_min !== undefined && data.compensation_max !== undefined) {
        return data.compensation_max >= data.compensation_min;
      }
      return true;
    },
    {
      path: ["compensation_max"],
      message: "Maximum compensation must be greater than or equal to minimum.",
    }
  )
  .refine(
    (data) => {
      if (data.min_experience_years !== undefined && data.max_experience_years !== undefined) {
        return data.max_experience_years >= data.min_experience_years;
      }
      return true;
    },
    {
      path: ["max_experience_years"],
      message: "Maximum experience must be greater than or equal to minimum.",
    }
  )
  .refine(
    (data) => {
      if (data.remote_scope === "selected_countries") {
        return data.eligible_country_codes.length > 0;
      }
      return true;
    },
    {
      path: ["eligible_country_codes"],
      message: "At least one eligible country is required for selected_countries scope.",
    }
  );

export type JobValues = z.infer<typeof jobSchema>;

/**
 * Form input type. Fields with schema defaults are optional on input, which is
 * what React Hook Form registers before validation runs. The validated output
 * is `JobValues`.
 */
export type JobFormValues = z.input<typeof jobSchema>;

export const jobFormDefaults: JobValues = {
  organization_id: "",
  category_id: "",
  title: "",
  slug: "",
  summary: undefined,
  description: "",
  responsibilities: [],
  qualifications: [],
  employment_type: "full_time",
  workplace_type: "remote",
  experience_level: "junior",
  min_experience_years: undefined,
  max_experience_years: undefined,
  location_city: undefined,
  location_region: undefined,
  country_code: undefined,
  remote_scope: "worldwide",
  eligible_country_codes: [],
  compensation_min: undefined,
  compensation_max: undefined,
  compensation_currency: "USD",
  compensation_period: "yearly",
  show_compensation: true,
  openings: 1,
  application_deadline: undefined,
  status: "draft",
};

// ============================================================================
// Job Skill schema (for form)
// ============================================================================

const jobSkillNameField = z
  .string()
  .trim()
  .min(1, "Enter a skill name.")
  .max(100, "Skill name is too long.");

const skillRequirementTypeField = z.enum(["required", "preferred"], "Select a requirement type.");

export const jobSkillFormSchema = z.object({
  skill_name: jobSkillNameField,
  requirement_type: skillRequirementTypeField,
});

export type JobSkillFormValues = z.infer<typeof jobSkillFormSchema>;

export const jobSkillFormOnlyDefaults: JobSkillFormValues = {
  skill_name: "",
  requirement_type: "required",
};

// ============================================================================
// Saved Job schema
// ============================================================================

export const savedJobSchema = z.object({
  candidate_user_id: z.string().uuid(),
  job_id: z.string().uuid(),
});

export type SavedJobValues = z.infer<typeof savedJobSchema>;