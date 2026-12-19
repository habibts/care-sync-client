import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Hospital, MapPin, Video } from "lucide-react";
import { AiHelpBanner } from "@/components/shared/ai-help-banner";
import { DepartmentIcon } from "@/components/shared/department-icon";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { allDoctors, clinics, departments } from "@/data/sample-data";
import { toQueryString } from "@/lib/doctor-query";
import { formatFee } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Clinic, Department } from "@/types";

export const metadata: Metadata = {
  title: "Clinics & Departments",
  description:
    "Explore CareSync's medical departments and partner clinics across Bangladesh, with consultation fees and available specialists.",
};

const cities = [...new Set(clinics.map((clinic) => clinic.city))];

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

export default async function ClinicsDepartmentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // The chosen city lives in the URL (?city=Dhaka), so the filtered list can be shared.
  // An unknown city simply shows every clinic.
  const { city } = await searchParams;
  const activeCity = cities.find((c) => c.toLowerCase() === String(city ?? "").toLowerCase());
  const visibleClinics = activeCity ? clinics.filter((c) => c.city === activeCity) : clinics;

  return (
    <>
      <PageHeader
        eyebrow="Clinics & departments"
        title="Find the right department and a clinic near you"
        description={`${departments.length} departments and ${clinics.length} partner clinics in ${cities.length} cities. Compare fees and see who is available before you book.`}
      >
        <div className="flex flex-wrap gap-3">
          <Button size="lg" asChild>
            <a href="#departments">Browse departments</a>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <a href="#clinics">Find a clinic</a>
          </Button>
        </div>
      </PageHeader>

      <section id="departments" className="scroll-mt-16 py-16" aria-labelledby="departments-title">
        <div className="container-page">
          <SectionHeading
            eyebrow="Departments"
            title={<span id="departments-title">What each department treats</span>}
          />
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {departments.map((department) => (
              <DepartmentCard key={department._id} department={department} />
            ))}
          </div>
          <div className="mt-8">
            <AiHelpBanner />
          </div>
        </div>
      </section>

      <section
        id="clinics"
        className="scroll-mt-16 border-t pt-16"
        aria-labelledby="clinics-title"
      >
        <div className="container-page">
          <SectionHeading
            eyebrow="Partner clinics"
            title={<span id="clinics-title">Clinics across Bangladesh</span>}
          />

          {/* City filter: plain links, so it also works before JavaScript loads */}
          <nav className="mt-8 flex flex-wrap gap-2" aria-label="Filter clinics by city">
            <CityLink label="All cities" count={clinics.length} active={!activeCity} />
            {cities.map((c) => (
              <CityLink
                key={c}
                label={c}
                city={c}
                count={clinics.filter((clinic) => clinic.city === c).length}
                active={c === activeCity}
              />
            ))}
          </nav>

          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleClinics.map((clinic) => (
              <ClinicCard key={clinic._id} clinic={clinic} />
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

function DepartmentCard({ department }: { department: Department }) {
  const doctors = allDoctors.filter((doctor) => doctor.department.slug === department.slug);
  const lowestFee = Math.min(...doctors.map((doctor) => doctor.consultationFee));
  const doctorCities = [...new Set(doctors.map((doctor) => doctor.city))];

  return (
    <article
      id={department.slug}
      className="flex scroll-mt-24 flex-col rounded-2xl border bg-card p-6 shadow-sm"
    >
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
          <DepartmentIcon name={department.icon} className="size-6" />
        </span>
        <div>
          <h3 className="text-xl font-semibold">{department.name}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {department.description}
          </p>
        </div>
      </div>

      <ul className="mt-5 mb-6 flex flex-wrap gap-1.5" aria-label="Common conditions">
        {department.commonConditions.map((condition) => (
          <li
            key={condition}
            className="rounded-full border bg-background px-2.5 py-0.5 text-xs text-muted-foreground"
          >
            {condition}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm">
          <p className="font-semibold">
            {plural(doctors.length, "specialist")}
            {doctors.length > 0 && ` · from ${formatFee(lowestFee)}`}
          </p>
          <p className="text-muted-foreground">{doctorCities.join(", ")}</p>
        </div>
        <Button variant="outline" size="lg" className="shrink-0" asChild>
          <Link
            href={`/doctors?department=${department.slug}`}
            aria-label={`View ${department.name} doctors`}
          >
            View doctors <ArrowRight />
          </Link>
        </Button>
      </div>
    </article>
  );
}

function CityLink({
  label,
  city,
  count,
  active,
}: {
  label: string;
  city?: string;
  count: number;
  active: boolean;
}) {
  return (
    <Link
      href={city ? `/clinics-departments?city=${encodeURIComponent(city)}` : "/clinics-departments"}
      scroll={false}
      replace
      aria-current={active ? "true" : undefined}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      {label} <span className="tabular-nums">({count})</span>
    </Link>
  );
}

function ClinicCard({ clinic }: { clinic: Clinic }) {
  return (
    <li className="flex flex-col rounded-2xl border bg-card p-5 shadow-sm">
      <h3 className="font-semibold">{clinic.name}</h3>
      <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
        <MapPin className="size-4 shrink-0" aria-hidden="true" /> {clinic.city}
      </p>
      <div className="mt-4 mb-5 flex flex-wrap gap-1.5">
        {clinic.departments.map((name) => (
          <Badge key={name} variant="secondary">
            {name}
          </Badge>
        ))}
        {clinic.modes.includes("in-person") && (
          <Badge variant="outline">
            <Hospital aria-hidden="true" /> In-person
          </Badge>
        )}
        {clinic.modes.includes("online") && (
          <Badge variant="outline">
            <Video aria-hidden="true" /> Online
          </Badge>
        )}
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4 text-sm">
        <span className="text-muted-foreground">{plural(clinic.doctorCount, "specialist")}</span>
        <Link
          href={`/doctors${toQueryString({ search: clinic.name })}`}
          className="font-medium text-primary hover:underline"
          aria-label={`View doctors at ${clinic.name}`}
        >
          View doctors
        </Link>
      </div>
    </li>
  );
}
