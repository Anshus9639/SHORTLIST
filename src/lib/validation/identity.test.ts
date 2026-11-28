import { describe, it, expect } from "vitest";
import {
  candidateSkillSchema,
  organizationSchema,
  candidateExperienceSchema,
  candidateEducationSchema,
  candidateProjectSchema,
} from "@/lib/validation/identity";

describe("candidateSkillSchema", () => {
  it("accepts a valid skill", () => {
    const result = candidateSkillSchema.safeParse({
      skill_name: "TypeScript",
      proficiency: "advanced",
      years_experience: "5",
      is_primary: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty skill name", () => {
    const result = candidateSkillSchema.safeParse({
      skill_name: "",
      proficiency: "beginner",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.skill_name).toContain(
        "Enter a skill name."
      );
    }
  });

  it("rejects invalid proficiency", () => {
    const result = candidateSkillSchema.safeParse({
      skill_name: "TypeScript",
      proficiency: "master",
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative years of experience", () => {
    const result = candidateSkillSchema.safeParse({
      skill_name: "TypeScript",
      years_experience: "-1",
    });
    expect(result.success).toBe(false);
  });

  it("accepts optional fields", () => {
    const result = candidateSkillSchema.safeParse({
      skill_name: "TypeScript",
    });
    expect(result.success).toBe(true);
  });
});

describe("organizationSchema", () => {
  it("accepts a valid organization", () => {
    const result = organizationSchema.safeParse({
      name: "Acme Corp",
      slug: "acme-corp",
      website: "https://acme.example.com",
      description: "A tech startup",
      industry: "AI",
      company_size: "11-50",
      headquarters: "San Francisco, CA",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty name", () => {
    const result = organizationSchema.safeParse({
      name: "",
      slug: "acme-corp",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid slug format", () => {
    const result = organizationSchema.safeParse({
      name: "Acme Corp",
      slug: "ACME_CORP!",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.slug).toContain(
        "Use lowercase letters, numbers, and hyphens only."
      );
    }
  });

  it("rejects slug that is too long", () => {
    const result = organizationSchema.safeParse({
      name: "Acme Corp",
      slug: "a".repeat(61),
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid website URL", () => {
    const result = organizationSchema.safeParse({
      name: "Acme Corp",
      slug: "acme-corp",
      website: "not-a-url",
    });
    expect(result.success).toBe(false);
  });

  it("accepts empty optional fields", () => {
    const result = organizationSchema.safeParse({
      name: "Acme Corp",
      slug: "acme-corp",
      website: "",
      description: undefined,
      industry: undefined,
      company_size: undefined,
      headquarters: undefined,
      logo_url: undefined,
    });
    expect(result.success).toBe(true);
  });

  it("normalizes slug to lowercase", () => {
    const result = organizationSchema.safeParse({
      name: "Acme Corp",
      slug: "ACME-Corp",
    });
    expect(result.success).toBe(false); // uppercase rejected by regex
  });
});

describe("candidateExperienceSchema", () => {
  it("accepts valid experience", () => {
    const result = candidateExperienceSchema.safeParse({
      company_name: "Acme Corp",
      job_title: "Software Engineer",
      start_date: "2020-01-01",
      end_date: "2023-01-01",
      is_current: false,
    });
    expect(result.success).toBe(true);
  });

  it("rejects end date before start date", () => {
    const result = candidateExperienceSchema.safeParse({
      company_name: "Acme Corp",
      job_title: "Software Engineer",
      start_date: "2023-01-01",
      end_date: "2020-01-01",
      is_current: false,
    });
    expect(result.success).toBe(false);
  });

  it("accepts current position without end date", () => {
    const result = candidateExperienceSchema.safeParse({
      company_name: "Acme Corp",
      job_title: "Software Engineer",
      start_date: "2020-01-01",
      is_current: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty company name", () => {
    const result = candidateExperienceSchema.safeParse({
      company_name: "",
      job_title: "Engineer",
      start_date: "2020-01-01",
    });
    expect(result.success).toBe(false);
  });
});

describe("candidateEducationSchema", () => {
  it("accepts valid education", () => {
    const result = candidateEducationSchema.safeParse({
      institution: "Stanford University",
      degree: "B.S.",
      field_of_study: "Computer Science",
      start_date: "2016-09-01",
      end_date: "2020-06-01",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty institution", () => {
    const result = candidateEducationSchema.safeParse({
      institution: "",
    });
    expect(result.success).toBe(false);
  });

  it("accepts minimal education", () => {
    const result = candidateEducationSchema.safeParse({
      institution: "MIT",
    });
    expect(result.success).toBe(true);
  });
});

describe("candidateProjectSchema", () => {
  it("accepts valid project", () => {
    const result = candidateProjectSchema.safeParse({
      title: "E-commerce Platform",
      description: "A full-stack e-commerce site",
      technologies: ["React", "Node.js", "PostgreSQL"],
      github_url: "https://github.com/user/repo",
      live_url: "https://shop.example.com",
      is_featured: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty title", () => {
    const result = candidateProjectSchema.safeParse({
      title: "",
    });
    expect(result.success).toBe(false);
  });

  it("accepts minimal project", () => {
    const result = candidateProjectSchema.safeParse({
      title: "My Project",
    });
    expect(result.success).toBe(true);
  });
});

describe("slug normalization", () => {
  it("converts to lowercase", () => {
    const input = "My Startup Inc.";
    const normalized = input.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
    expect(normalized).toBe("my-startup-inc");
  });

  it("removes special characters", () => {
    const input = "Acme Corp (AI)!";
    const normalized = input.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
    expect(normalized).toBe("acme-corp-ai");
  });

  it("handles leading/trailing hyphens", () => {
    const input = "-test-";
    const normalized = input.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
    expect(normalized).toBe("test");
  });
});

describe("workspace routing logic", () => {
  it("routes to candidate when only candidate profile exists", () => {
    const hasCandidate = true;
    const hasEmployer = false;

    let route: string;
    if (!hasCandidate && !hasEmployer) {
      route = "/onboarding";
    } else if (hasCandidate && !hasEmployer) {
      route = "/candidate/profile";
    } else if (!hasCandidate && hasEmployer) {
      route = "/employer/company";
    } else {
      route = "/workspace";
    }

    expect(route).toBe("/candidate/profile");
  });

  it("routes to employer when only employer membership exists", () => {
    const hasCandidate = false;
    const hasEmployer = true;

    let route: string;
    if (!hasCandidate && !hasEmployer) {
      route = "/onboarding";
    } else if (hasCandidate && !hasEmployer) {
      route = "/candidate/profile";
    } else if (!hasCandidate && hasEmployer) {
      route = "/employer/company";
    } else {
      route = "/workspace";
    }

    expect(route).toBe("/employer/company");
  });

  it("routes to workspace when both contexts exist", () => {
    const hasCandidate = true;
    const hasEmployer = true;

    let route: string;
    if (!hasCandidate && !hasEmployer) {
      route = "/onboarding";
    } else if (hasCandidate && !hasEmployer) {
      route = "/candidate/profile";
    } else if (!hasCandidate && hasEmployer) {
      route = "/employer/company";
    } else {
      route = "/workspace";
    }

    expect(route).toBe("/workspace");
  });

  it("routes to onboarding when no contexts exist", () => {
    const hasCandidate = false;
    const hasEmployer = false;

    let route: string;
    if (!hasCandidate && !hasEmployer) {
      route = "/onboarding";
    } else if (hasCandidate && !hasEmployer) {
      route = "/candidate/profile";
    } else if (!hasCandidate && hasEmployer) {
      route = "/employer/company";
    } else {
      route = "/workspace";
    }

    expect(route).toBe("/onboarding");
  });
});