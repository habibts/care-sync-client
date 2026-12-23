import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DepartmentIcon, departmentHue } from "@/components/shared/department-icon";
import { DoctorPhoto } from "@/components/shared/doctor-photo";
import { Rating } from "@/components/shared/rating";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { Button } from "@/components/ui/button";
import { formatFee, formatSlot } from "@/lib/format";
import type { DoctorSummary } from "@/types";

/**
 * One doctor in the list on the All Doctors page.
 * Reads like a chamber sign: who, which degrees and where on the left;
 * when, how much and the actions in a column on the right, so rows are easy to compare.
 */
export function DoctorCard({ doctor }: { doctor: DoctorSummary }) {
  const profileHref = `/doctors/${doctor._id}`;
  const visits = doctor.modes.map((mode) => (mode === "online" ? "online" : "in person"));

  return (
    <article className="group surface surface-hover grid gap-x-6 gap-y-5 p-4 sm:grid-cols-[minmax(0,1fr)_13rem] sm:p-5">
      <div className="flex min-w-0 gap-4 sm:gap-5">
        <DoctorPhoto
          src={doctor.image}
          alt={`Portrait of ${doctor.name}`}
          width={96}
          height={96}
          className="size-20 shrink-0 rounded-lg object-cover sm:size-28"
        />
        <div className="min-w-0">
          <p
            style={departmentHue(doctor.department.slug)}
            className="tint mb-1.5 inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 text-xs font-semibold"
          >
            <DepartmentIcon slug={doctor.department.slug} className="size-3.5" />
            {doctor.department.name}
          </p>
          <h3 className="text-xl">
            <Link
              href={profileHref}
              className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              {doctor.name}
            </Link>{" "}
            {doctor.isVerifiedBadge && <VerifiedBadge />}
          </h3>
          <p>{doctor.specialization}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {doctor.qualifications.join(", ")}. {doctor.experienceYears} years of practice.
          </p>
          <p className="text-sm text-muted-foreground">
            {doctor.clinic.name}, {doctor.city}
          </p>
          <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <Rating value={doctor.avgRating} count={doctor.reviewCount} />
            <span className="inline-block text-muted-foreground first-letter:uppercase">
              {visits.join(" or ")}
            </span>
          </p>
        </div>
      </div>

      <div className="flex flex-col rounded-lg bg-muted p-4">
        <dl className="flex justify-between gap-4 text-sm sm:block">
          <div>
            <dt className="text-muted-foreground">Next open time</dt>
            <dd className="font-semibold">
              {doctor.nextAvailable ? formatSlot(doctor.nextAvailable) : "None right now"}
            </dd>
          </div>
          <div className="max-sm:text-right sm:mt-1">
            <dt className="text-muted-foreground sm:sr-only">Fee</dt>
            <dd className="font-semibold tabular-nums">
              {formatFee(doctor.consultationFee)}
              <span className="hidden font-normal text-muted-foreground sm:inline"> per visit</span>
            </dd>
          </div>
        </dl>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-auto sm:pt-3">
          <Button asChild>
            <Link href={`${profileHref}#book`} aria-label={`Book ${doctor.name}`}>
              Book
              <ArrowRight
                className="transition-transform group-hover/button:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={profileHref} aria-label={`View the profile of ${doctor.name}`}>
              Profile
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
