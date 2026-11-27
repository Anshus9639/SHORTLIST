import {
  BrainCircuit,
  CloudCog,
  Code2,
  Cpu,
  Database,
  ShieldCheck,
  Smartphone,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export type TechnicalCategory = {
  slug: string;
  name: string;
  description: string;
  icon: LucideIcon;
};

/**
 * The technical domains SHORTLIST is built for. These are category previews,
 * not job listings.
 */
export const technicalCategories: TechnicalCategory[] = [
  {
    slug: "software-engineering",
    name: "Software Engineering",
    description:
      "Product engineers, backend and frontend developers, and full-stack builders.",
    icon: Code2,
  },
  {
    slug: "ai-machine-learning",
    name: "AI & Machine Learning",
    description:
      "Applied AI engineers, ML researchers, and model and platform specialists.",
    icon: BrainCircuit,
  },
  {
    slug: "data-engineering",
    name: "Data Engineering",
    description:
      "Data platform, analytics engineering, and pipeline and warehouse roles.",
    icon: Database,
  },
  {
    slug: "cloud-devops",
    name: "Cloud & DevOps",
    description:
      "Platform, SRE, infrastructure, and release engineering professionals.",
    icon: CloudCog,
  },
  {
    slug: "cybersecurity",
    name: "Cybersecurity",
    description:
      "Application security, offensive and defensive security, and compliance engineering.",
    icon: ShieldCheck,
  },
  {
    slug: "mobile-development",
    name: "Mobile Development",
    description:
      "iOS, Android, and cross-platform engineers shipping production apps.",
    icon: Smartphone,
  },
  {
    slug: "robotics-embedded",
    name: "Robotics & Embedded Systems",
    description:
      "Embedded software, firmware, controls, and robotics engineers.",
    icon: Cpu,
  },
  {
    slug: "emerging-technology",
    name: "Emerging Technology",
    description:
      "New interfaces, distributed systems, and other frontier technical work.",
    icon: Sparkles,
  },
];

export const primaryNavigation = [
  { label: "Explore", href: "/#domains" },
  { label: "For candidates", href: "/#candidates" },
  { label: "For startups", href: "/#startups" },
  { label: "How it works", href: "/#how-it-works" },
] as const;

export const candidateSteps = [
  {
    title: "Create a technical profile",
    description:
      "Set up a focused profile built around your craft, not a generic CV.",
  },
  {
    title: "Showcase projects and skills",
    description:
      "Show what you have built: repositories, systems, experiments, and the tools you use.",
  },
  {
    title: "Discover relevant opportunities",
    description:
      "Find technical roles from startups and product teams that match your direction.",
  },
  {
    title: "Apply and track progress",
    description:
      "Keep applications, conversations, and next steps in one clear place.",
  },
] as const;

export const startupSteps = [
  {
    title: "Create a company profile",
    description:
      "Explain what your team builds and the engineering problems you are solving.",
  },
  {
    title: "Publish a technical vacancy",
    description:
      "Describe the engineering work, the stack, and the standard you hire against.",
  },
  {
    title: "Discover and review talent",
    description:
      "Review technical profiles with real project evidence, not keyword-stuffed resumes.",
  },
  {
    title: "Build your shortlist",
    description:
      "Shortlist the engineers worth a conversation and move hiring forward.",
  },
] as const;

export const philosophyPrinciples = [
  {
    title: "Technical-only discovery",
    description:
      "Every profile and listing is measured against technical work. No generalist noise.",
  },
  {
    title: "Skills beyond job titles",
    description:
      "Evaluate what someone can build, not only where they worked or what their title says.",
  },
  {
    title: "Practical project visibility",
    description:
      "Projects and systems carry more signal than a page of buzzwords.",
  },
  {
    title: "Smarter candidate discovery",
    description:
      "AI-assisted search is part of the roadmap, designed to support human judgement.",
  },
  {
    title: "Transparent hiring workflows",
    description:
      "Clear stages and clear expectations. No black-box process for either side.",
  },
] as const;
