import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DoctorCard } from "@/components/shared/doctor-card";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { featuredDoctors } from "@/data/sample-data";

/**
 * Dynamic Section 1: top-rated verified specialists.
 * Uses sample data for now; later this reads GET /api/doctors/featured
 * (verified + approved doctors sorted by rating).
 */
export function FeaturedDoctors() {
  return (
    <section className="py-20" aria-labelledby="featured-doctors-title">
      <div className="container-page">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Featured specialists"
            title={<span id="featured-doctors-title">Top-rated doctors, verified by CareSync</span>}
            description="Every specialist below has passed license verification and is rated highly by patients after real consultations."
          />
          <Button variant="outline" size="lg" className="shrink-0 self-start sm:self-auto" asChild>
            <Link href="/doctors">
              View all specialists <ArrowRight />
            </Link>
          </Button>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredDoctors.map((doctor, index) => (
            <Reveal key={doctor._id} delay={(index % 3) * 0.08} className="h-full min-w-0">
              <DoctorCard doctor={doctor} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
