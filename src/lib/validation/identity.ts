import { z } from "zod";

const emailField = z
  .email("Enter a valid email address.")
  .max(254, "Email is too long.");

const passwordField = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(72, "Use 72 characters or fewer.")
  .regex(/[A-Za-z]/, "Include at least one letter.")
  .regex(/[0-9]/, "Include at least one number.");

const fullNameField = z
  .string()
  .trim()
  .min(2, "Enter your full name.")
  .max(80, "Name is too long.");

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password."),
});

export const signUpSchema = z
  .object({
    fullName: fullNameField,
    email: emailField,
    password: passwordField,
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const updatePasswordSchema = z
  .object({
    password: passwordField,
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type UpdatePasswordValues = z.infer<typeof updatePasswordSchema>;

// ============================================================================
// Candidate skill schema
// ============================================================================

const skillNameField = z
  .string()
  .trim()
  .min(1, "Enter a skill name.")
  .max(100, "Skill name is too long.");

const proficiencyField = z.enum([
  "beginner",
  "intermediate",
  "advanced",
  "expert",
]);

const yearsExperienceField = z
  .string()
  .trim()
  .optional()
  .refine(
    (val) => val === undefined || val === "" || /^\d+(\.\d+)?$/.test(val ?? ""),
    "Years of experience must be a number."
  );

export const candidateSkillSchema = z.object({
  skill_name: skillNameField,
  normalized_name: z.string().optional(),
  proficiency: proficiencyField.optional(),
  years_experience: yearsExperienceField,
  is_primary: z.boolean().optional(),
});

export type CandidateSkillValues = z.infer<typeof candidateSkillSchema>;

export const candidateSkillFormDefaults: CandidateSkillValues = {
  skill_name: "",
  normalized_name: undefined,
  proficiency: undefined,
  years_experience: undefined,
  is_primary: undefined,
};

// ============================================================================
// Organization schema
// ============================================================================

const organizationSlugField = z
  .string()
  .trim()
  .min(1, "Enter a company slug.")
  .max(60, "Slug is too long.")
  .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only.");

const websiteField = z
  .string()
  .trim()
  .max(255, "Website is too long.")
  .refine(
    (val) => val === "" || /^https?:\/\//i.test(val),
    "Website must start with http:// or https://"
  );

const companySizeField = z.enum([
  "1-10",
  "11-50",
  "51-200",
  "201-500",
  "501-1000",
  "1000+",
]);

export const organizationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Company name is too short.")
    .max(100, "Company name is too long."),
  slug: organizationSlugField,
  website: websiteField.optional(),
  description: z.string().trim().max(500, "Description is too long.").optional(),
  industry: z.string().trim().max(100, "Industry is too long.").optional(),
  company_size: companySizeField.optional(),
  headquarters: z.string().trim().max(100, "Headquarters is too long.").optional(),
  logo_url: z.string().trim().max(255, "Logo URL is too long.").optional(),
});

export type OrganizationValues = z.infer<typeof organizationSchema>;

export const organizationFormDefaults: OrganizationValues = {
  name: "",
  slug: "",
  website: "",
  description: undefined,
  industry: undefined,
  company_size: undefined,
  headquarters: undefined,
  logo_url: undefined,
};

// ============================================================================
// Candidate experience schema
// ============================================================================

const dateString = z.string().trim().refine((val) => val !== "", {
  message: "This field is required.",
});

export const candidateExperienceSchema = z
  .object({
    company_name: z
      .string()
      .trim()
      .min(1, "Enter company name.")
      .max(100, "Too long."),
    job_title: z.string().trim().min(1, "Enter job title.").max(100, "Too long."),
    description: z.string().trim().max(1000, "Description is too long.").optional(),
    start_date: dateString,
    end_date: dateString.optional(),
    is_current: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (data.is_current) {
        return true;
      }
      if (!data.end_date) {
        return true;
      }
      return data.end_date >= data.start_date;
    },
    {
      path: ["end_date"],
      message: "End date cannot be before start date.",
    }
  )
  .refine(
    (data) => {
      if (data.is_current && data.end_date) {
        return false;
      }
      return true;
    },
    {
      path: ["end_date"],
      message: "Current positions must not have an end date.",
    }
  );

export type CandidateExperienceValues = z.infer<typeof candidateExperienceSchema>;

export const candidateExperienceFormDefaults: CandidateExperienceValues = {
  company_name: "",
  job_title: "",
  description: undefined,
  start_date: "",
  end_date: undefined,
  is_current: undefined,
};

// ============================================================================
// Candidate education schema
// ============================================================================

export const candidateEducationSchema = z.object({
  institution: z.string().trim().min(1, "Enter institution.").max(100, "Too long."),
  degree: z.string().trim().max(100, "Degree is too long.").optional(),
  field_of_study: z.string().trim().max(100, "Field of study is too long.").optional(),
  start_date: dateString.optional(),
  end_date: dateString.optional(),
  description: z.string().trim().max(1000, "Description is too long.").optional(),
});

export type CandidateEducationValues = z.infer<typeof candidateEducationSchema>;

export const candidateEducationFormDefaults: CandidateEducationValues = {
  institution: "",
  degree: undefined,
  field_of_study: undefined,
  start_date: undefined,
  end_date: undefined,
  description: undefined,
};

// ============================================================================
// Candidate project schema
// ============================================================================

export const candidateProjectSchema = z.object({
  title: z.string().trim().min(1, "Enter project title.").max(100, "Too long."),
  description: z.string().trim().max(1000, "Description is too long.").optional(),
  technologies: z.array(z.string().trim().max(50)).optional(),
  github_url: z.string().trim().max(255).optional(),
  live_url: z.string().trim().max(255).optional(),
  is_featured: z.boolean().optional(),
});

export type CandidateProjectValues = z.infer<typeof candidateProjectSchema>;

export const candidateProjectFormDefaults: CandidateProjectValues = {
  title: "",
  description: undefined,
  technologies: undefined,
  github_url: undefined,
  live_url: undefined,
  is_featured: undefined,
};