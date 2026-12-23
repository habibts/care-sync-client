import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { DoctorPhoto } from "@/components/shared/doctor-photo";
import { Heartbeat } from "@/components/shared/heartbeat";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { advisoryFocus, clinicalStandards, problems } from "@/data/about";
import { getClinics, getDepartments, getDoctors } from "@/lib/api";
import { toQueryString } from "@/lib/doctor-query";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "CareSync's mission and vision, the healthcare advisory team, partner medical centers and the clinical standards we follow.",
};

export default async function AboutPage() {
  const [departments, clinics, { doctors }] = await Promise.all([
    getDepartments(),
    getClinics(),
    getDoctors({ sort: "experience", limit: 50 }),
  ]);
  const cities = [...new Set(clinics.map((clinic) => clinic.city))];

  // The most experienced verified doctor from each department
  const advisoryTeam = departments.flatMap(({ slug, name }) => {
    const doctor = doctors.find((d) => d.department.slug === slug && d.isVerifiedBadge);
    return doctor ? [{ doctor, focus: advisoryFocus[slug] ?? name }] : [];
  });

  return (
    <>
      {/* The mission is the page's headline; the vision sits beside it */}
      <header className="bg-board text-board-foreground"><div className="container-page grid gap-x-16 gap-y-8 pt-10 pb-14 sm:pt-16 sm:pb-20 lg:grid-cols-[1.9fr_1fr] lg:items-end">
        <div className="animate-enter">
          <p className="text-board-muted">Our mission</p>
          <h1 className="mt-2 max-w-3xl text-3xl sm:text-4xl lg:text-5xl">
            Help every patient reach the right specialist, at a time they can count on and a price
            they know in advance
          </h1>
        </div>
        <div className="animate-enter [animation-delay:120ms]">
          <Heartbeat className="mb-6 text-board-muted/70" />
          <h2 className="font-sans text-base font-normal text-board-muted">Our vision</h2>
          <p className="mt-2 max-w-md text-lg text-pretty">
            A Bangladesh where good medical care doesn&apos;t depend on which city you live in or
            who you know.
          </p>
        </div>
      </div></header>

      {/* Why CareSync exists */}
      <section className="bg-muted py-16 sm:py-20" aria-labelledby="why-title">
        <div className="container-page">
          <SectionHeading
            id="why-title"
            title="What we set out to fix"
            description="Seeing a specialist often means phone calls, queues and guesswork. These are the four problems we started with."
          />
          <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:gap-5">
            {problems.map((item, index) => (
              <Reveal
                key={item.problem}
                delay={(index % 2) * 90}
                className="surface surface-hover p-5 sm:p-6"
              >
                <dt className="font-heading text-xl font-semibold">{item.problem}</dt>
                <dd className="mt-1.5 text-muted-foreground">{item.answer}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* Clinical standards */}
      <section
        id="standards"
        className="container-page scroll-mt-16 py-16 sm:py-24"
        aria-labelledby="standards-title"
      >
        <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_2fr]">
          <SectionHeading
            id="standards-title"
            title="The rules we don't bend"
            description="Every doctor, clinic and feature on CareSync follows them."
          />
          <ul className="grid gap-4 sm:grid-cols-2">
            {clinicalStandards.map((standard, index) => (
              <Reveal
                as="li"
                key={standard.title}
                delay={(index % 2) * 90}
                className="surface surface-hover p-5 sm:p-6"
              >
                <Check className="mb-3 size-5 text-primary" strokeWidth={2.5} aria-hidden="true" />
                <h3 className="text-xl">{standard.title}</h3>
                <p className="mt-1 text-pretty text-muted-foreground">{standard.description}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Healthcare advisory team */}
      <section
        id="team"
        className="container-page scroll-mt-16"
        aria-labelledby="team-title"
      >
        <SectionHeading
          id="team-title"
          title="Healthcare advisory team"
          description="One specialist from each department advises us on safety and patient care."
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {advisoryTeam.map(({ doctor, focus }, index) => (
            <Reveal as="li" key={doctor._id} delay={(index % 3) * 90} className="min-w-0">
              <div className="group surface surface-hover relative flex h-full gap-4 p-4 sm:p-5">
              <DoctorPhoto
                src={doctor.image}
                alt=""
                width={96}
                height={96}
                className="size-20 shrink-0 rounded-lg object-cover sm:size-24"
              />
              <div className="min-w-0">
                <h3 className="text-lg">
                  {/* The link covers the whole entry */}
                  <Link
                    href={`/doctors/${doctor._id}`}
                    className="underline-offset-4 outline-none group-hover:underline after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
                  >
                    {doctor.name}
                  </Link>
                </h3>
                <p className="text-sm">
                  {doctor.department.name}, {doctor.experienceYears} years
                </p>
                <p className="mt-1 text-sm text-muted-foreground">Advises on {focus}</p>
              </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Partner medical centers, grouped by city */}
      <section
        id="partners"
        className="container-page scroll-mt-16 pt-16 sm:pt-24"
        aria-labelledby="partners-title"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            id="partners-title"
            title={`${clinics.length} partner medical centers in ${cities.length} cities`}
          />
          <Link href="/clinics-departments#clinics" className="text-link shrink-0">
            See all clinics
          </Link>
        </div>
        <dl className="surface mt-8 divide-y px-5 sm:px-6">
          {cities.map((city) => (
            <div key={city} className="grid gap-x-12 gap-y-2 py-5 sm:grid-cols-[10rem_1fr]">
              <dt className="font-heading text-xl font-semibold">{city}</dt>
              <dd>
                <ul className="flex flex-wrap gap-x-8 gap-y-1.5">
                  {clinics
                    .filter((clinic) => clinic.city === city)
                    .map((clinic) => (
                      <li key={clinic._id}>
                        <Link
                          href={`/doctors${toQueryString({ search: clinic.name })}`}
                          className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {clinic.name}
                        </Link>
                      </li>
                    ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button size="lg" asChild>
            <Link href="/doctors">Find a specialist</Link>
          </Button>
          <Link href="/register?role=operator" className="text-link">
            Join as a doctor
          </Link>
        </div>
      </section>
    </>
  );
}
