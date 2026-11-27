import type { Metadata } from "next";

import { SignUpForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Create an account",
  description:
    "Create a SHORTLIST account and join the technical hiring marketplace.",
};

export default function SignUpPage() {
  return <SignUpForm />;
}
