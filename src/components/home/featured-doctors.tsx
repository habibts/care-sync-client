import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DepartmentIcon, departmentHue } from "@/components/shared/department-icon";
import { Rating } from "@/components/shared/rating";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { Button } from "@/components/ui/button";
import { featuredDoctors } from "@/data/sample-data";
import { formatFee, formatSlot } from "@/lib/format";
import type { DoctorSummary } from "@/types";

/**
 * Dynamic Section 1: top-rated verified specialists.
 * Uses sample data for now; later this reads GET /api/doctors/featured
 * (verified + approved doctors sorted by rating).
 */
export function FeaturedDoctors() {
  return (
    <section className="container-page py-16 sm:py-24" aria-labelledby="featured-doctors-title">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          id="featured-doctors-title"
          title="Highest rated by patients"
          description="We check every doctor's license before listing them. Only people who had a consultation can leave a rating."
        />
        <Link href="/doctors" className="text-link shrink-0">
          See all doctors
        </Link>
      </div>

      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {featuredDoctors.map((doctor, index) => (
          <Reveal as="li" key={doctor._id} delay={(index % 3) * 90} className="min-w-0">
            <FeaturedDoctor doctor={doctor} />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

function FeaturedDoctor({ doctor }: { doctor: DoctorSummary }) {
  const href = `/doctors/${doctor._id}`;

  return (
    <article className="group surface surface-hover flex h-full flex-col overflow-hidden">
      {/* The band has the department's own color and icon */}
      <div
        className="tint relative h-24 overflow-hidden px-5 pt-4 text-sm font-semibold"
        style={departmentHue(doctor.department.slug)}
      >
        {doctor.department.name}
        <DepartmentIcon
          slug={doctor.department.slug}
          className="absolute -top-3 -right-3 size-28 opacity-15 transition-transform duration-500 group-hover:scale-115 group-hover:-rotate-12"
        />
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5">
        <div className="flex items-end justify-between">
          <Image
            src={doctor.image}
            alt={`Portrait of ${doctor.name}`}
            width={96}
            height={96}
            className="relative -mt-11 size-24 rounded-xl border-4 border-card object-cover"
          />
          <Rating value={doctor.avgRating} count={doctor.reviewCount} className="pb-1 text-sm" />
        </div>
        <h3 className="mt-3 text-xl">
          <Link
            href={href}
            className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {doctor.name}
          </Link>{" "}
          {doctor.isVerifiedBadge && <VerifiedBadge />}
        </h3>
        <p>{doctor.specialization}</p>
        <p className="mb-4 text-sm text-muted-foreground">
          {doctor.clinic.name}, {doctor.city}
        </p>

        {/* Pushed to the bottom so neighbors line up */}
        <dl className="mt-auto flex justify-between gap-4 border-t pt-3.5 text-sm">
          <div>
            <dt className="text-muted-foreground">Next open time</dt>
            <dd className="font-semibold">{formatSlot(doctor.nextAvailable)}</dd>
          </div>
          <div className="text-right">
            <dt className="text-muted-foreground">Fee</dt>
            <dd className="font-semibold tabular-nums">{formatFee(doctor.consultationFee)}</dd>
          </div>
        </dl>
        <Button size="lg" className="mt-4" asChild>
          <Link href={`${href}#book`} aria-label={`Book ${doctor.name}`}>
            Book a visit
            <ArrowRight
              className="transition-transform group-hover/button:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </Button>
      </div>
    </article>
  );
}
