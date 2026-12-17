import { DepartmentsSection } from "@/components/home/departments-section";
import { FeaturedDoctors } from "@/components/home/featured-doctors";
import { Hero } from "@/components/home/hero";
import { HowItWorksSection } from "@/components/home/how-it-works-section";

// Home page. Each section is its own component in src/components/home;
// the remaining sections are added in the next steps.
export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedDoctors />
      <DepartmentsSection />
      <HowItWorksSection />
    </>
  );
}
