import { DepartmentsSection } from "@/components/home/departments-section";
import { FeaturedDoctors } from "@/components/home/featured-doctors";
import { Hero } from "@/components/home/hero";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { TrustMetrics } from "@/components/home/trust-metrics";

// Home page. Each section is its own component in src/components/home.
export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedDoctors />
      <DepartmentsSection />
      <HowItWorksSection />
      <TrustMetrics />
      <TestimonialsSection />
    </>
  );
}
