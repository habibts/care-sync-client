import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { AiHelpBanner } from "@/components/shared/ai-help-banner";
import { DepartmentTile } from "@/components/shared/department-icon";
import { PageHeader } from "@/components/shared/page-header";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { allDoctors, clinics, departments } from "@/data/sample-data";
import { tabActiveClass, tabClass } from "@/components/shared/tab-styles";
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
        title="Departments and clinics"
        description={`${departments.length} departments and ${clinics.length} partner clinics in ${cities.length} cities. Compare fees and see who is available before you book.`}
      >
        <a href="#clinics" className="text-link">
          Skip to the clinics
        </a>
      </PageHeader>

      <section
        id="departments"
        className="container-page scroll-mt-16"
        aria-labelledby="departments-title"
      >
        <h2 id="departments-title" className="sr-only">
          Departments
        </h2>
        <ul className="grid gap-4 md:grid-cols-2 lg:gap-5">
          {departments.map((department, index) => (
            <DepartmentCard key={department._id} department={department} delay={(index % 2) * 90} />
          ))}
        </ul>
        <Reveal className="mt-5">
          <AiHelpBanner />
        </Reveal>
      </section>

      <section
        id="clinics"
        className="container-page scroll-mt-16 pt-16 sm:pt-24"
        aria-labelledby="clinics-title"
      >
        <SectionHeading id="clinics-title" title="Partner clinics" />

        {/* City filter: plain links, so it also works before JavaScript loads */}
        <nav
          className="mt-6 flex gap-x-6 overflow-x-auto border-b max-sm:-mx-4 max-sm:px-4"
          aria-label="Filter clinics by city"
        >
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
      </section>
    </>
  );
}

function DepartmentCard({ department, delay }: { department: Department; delay: number }) {
  const doctors = allDoctors.filter((doctor) => doctor.department.slug === department.slug);
  const lowestFee = Math.min(...doctors.map((doctor) => doctor.consultationFee));
  const doctorCities = [...new Set(doctors.map((doctor) => doctor.city))];

  return (
    <Reveal as="li" id={department.slug} delay={delay} className="scroll-mt-20">
      <article className="group surface surface-hover relative flex h-full flex-col p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <DepartmentTile slug={department.slug} className="size-14 [&_svg]:size-7" />
          <h3 className="text-2xl">{department.name}</h3>
        </div>
        <p className="mt-4 text-pretty">{department.description}</p>
        <p className="mt-1.5 mb-5 text-sm text-muted-foreground">
          Common reasons: {department.commonConditions.join(", ").toLowerCase()}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t pt-4 text-sm">
          {doctors.length > 0 && (
            <p>
              <span className="font-semibold">From {formatFee(lowestFee)}</span>{" "}
              <span className="text-muted-foreground">in {doctorCities.join(", ")}</span>
            </p>
          )}
          {/* The link covers the whole card */}
          <Link
            href={`/doctors?department=${department.slug}`}
            className="inline-flex items-center gap-1.5 font-semibold text-primary outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
            aria-label={`View ${plural(doctors.length, "doctor")} in ${department.name}`}
          >
            View {plural(doctors.length, "doctor")}
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </article>
    </Reveal>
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
      className={cn(tabClass, active && tabActiveClass)}
    >
      {label} <span className="font-normal text-muted-foreground tabular-nums">{count}</span>
    </Link>
  );
}

function ClinicCard({ clinic }: { clinic: Clinic }) {
  const visits = clinic.modes.map((mode) => (mode === "online" ? "online" : "in person"));

  return (
    <li className="group surface surface-hover relative flex animate-enter flex-col p-5">
      <h3 className="text-lg">{clinic.name}</h3>
      <p className="mt-1 flex items-center gap-1.5 text-sm">
        <MapPin className="size-4 text-primary" aria-hidden="true" />
        {clinic.city}
      </p>
      <p className="mt-2 mb-4 text-sm text-muted-foreground">
        {clinic.departments.join(", ")}, {visits.join(" and ")}
      </p>
      <Link
        href={`/doctors${toQueryString({ search: clinic.name })}`}
        className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-primary outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
        aria-label={`View ${plural(clinic.doctorCount, "doctor")} at ${clinic.name}`}
      >
        View {plural(clinic.doctorCount, "doctor")}
        <ArrowRight
          className="size-4 transition-transform duration-300 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </Link>
    </li>
  );
}
