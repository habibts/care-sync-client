import { DepartmentsSection } from "@/components/home/departments-section";
import { FeaturedDoctors } from "@/components/home/featured-doctors";
import { FeedbackSection } from "@/components/home/feedback-section";
import { Hero } from "@/components/home/hero";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { getDepartments, getDoctors, getFeaturedReviews, getPublicNumbers } from "@/lib/api";

// Home page. Each section is its own component in src/components/home.
export default async function HomePage() {
  const [departments, byOpenTime, topRated, reviews, numbers] = await Promise.all([
    getDepartments(),
    getDoctors({ sort: "available", limit: 50 }),
    getDoctors({ sort: "rating", limit: 6 }),
    getFeaturedReviews(),
    getPublicNumbers(),
  ]);

  return (
    <>
      <Hero doctors={byOpenTime.doctors} departments={departments} />
      <FeaturedDoctors doctors={topRated.doctors} />
      <DepartmentsSection departments={departments} />
      <HowItWorksSection />
      <FeedbackSection reviews={reviews} numbers={numbers} />
    </>
  );
}
