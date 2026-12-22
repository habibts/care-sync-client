import { DepartmentsSection } from "@/components/home/departments-section";
import { FeaturedDoctors } from "@/components/home/featured-doctors";
import { FeedbackSection } from "@/components/home/feedback-section";
import { Hero } from "@/components/home/hero";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { allDoctors } from "@/data/sample-data";

// For the hero's board. Future: GET /api/doctors?sort=available
const byOpenTime = [...allDoctors].sort(
  (a, b) => Date.parse(a.nextAvailable) - Date.parse(b.nextAvailable),
);
const cities = [...new Set(allDoctors.map((doctor) => doctor.city))].sort();

// Home page. Each section is its own component in src/components/home.
export default function HomePage() {
  return (
    <>
      <Hero doctors={byOpenTime} cities={cities} />
      <FeaturedDoctors />
      <DepartmentsSection />
      <HowItWorksSection />
      <FeedbackSection />
    </>
  );
}
