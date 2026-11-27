import { Categories } from "@/components/marketing/categories";
import { FinalCta } from "@/components/marketing/final-cta";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Philosophy } from "@/components/marketing/philosophy";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Categories />
      <HowItWorks />
      <Philosophy />
      <FinalCta />
    </>
  );
}
