import { getAppUrl } from "@/config/env";

export const siteConfig = {
  name: "SHORTLIST",
  tagline: "Find engineers. Not just resumes.",
  description:
    "A dedicated hiring marketplace connecting ambitious startups with technical talent across software engineering, AI, data, cloud and beyond.",
  url: getAppUrl(),
  category: "Technical Hiring Marketplace",
  links: {
    login: "/login",
    signup: "/signup",
    forgotPassword: "/forgot-password",
  },
} as const;
