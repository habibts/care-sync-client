import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, Target } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { advisoryTeam, clinicalStandards, problems } from "@/data/about";
import { clinics } from "@/data/sample-data";
import { toQueryString } from "@/lib/doctor-query";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "CareSync's mission and vision, the healthcare advisory team, partner medical centers and the clinical standards we follow.",
};

const cities = [...new Set(clinics.map((clinic) => clinic.city))];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About CareSync"
        title="Specialist care should be easy to find and simple to book"
        description="CareSync connects patients across Bangladesh with specialists and clinics, with clear fees, guaranteed times and secure payment."
      />

      {/* Mission and vision */}
      <section className="py-16" aria-label="Mission and vision">
        <div className="container-page grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          <div className="rounded-2xl bg-brand-gradient p-7 text-primary-foreground sm:p-10">
            <Target className="size-7" aria-hidden="true" />
            <h2 className="mt-5 text-lg font-semibold">Our mission</h2>
            <p className="mt-2 font-heading text-2xl leading-snug font-semibold text-balance sm:text-3xl">
              Help every patient reach the right specialist, at a time they can count on and a price
              they know in advance.
            </p>
          </div>
          <div className="rounded-2xl border bg-card p-7 shadow-sm sm:p-10">
            <Eye className="size-7 text-primary" aria-hidden="true" />
            <h2 className="mt-5 text-lg font-semibold">Our vision</h2>
            <p className="mt-2 text-lg leading-relaxed text-muted-foreground">
              A Bangladesh where good medical care doesn&apos;t depend on which city you live in or
              who you know.
            </p>
          </div>
        </div>
      </section>

      {/* Why CareSync exists */}
      <section className="border-y bg-muted/40 py-16" aria-labelledby="why-title">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <SectionHeading
            eyebrow="Why we built it"
            title={<span id="why-title">What we set out to fix</span>}
            description="Seeing a specialist often means phone calls, queues and guesswork. These are the four problems we started with."
          />
          <dl className="divide-y rounded-2xl border bg-card px-6 shadow-sm">
            {problems.map((item) => (
              <div key={item.problem} className="grid gap-1.5 py-5 sm:grid-cols-2 sm:gap-6">
                <dt className="font-semibold">{item.problem}</dt>
                <dd className="text-sm leading-relaxed text-muted-foreground">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Clinical standards */}
      <section id="standards" className="scroll-mt-16 py-16" aria-labelledby="standards-title">
        <div className="container-page">
          <SectionHeading
            eyebrow="Clinical standards"
            title={<span id="standards-title">The rules we don&apos;t bend</span>}
          />
          <ul className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {clinicalStandards.map((standard) => (
              <li key={standard.title} className="flex gap-4">
                <standard.icon className="mt-0.5 size-6 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <h3 className="font-semibold">{standard.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {standard.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Healthcare advisory team */}
      <section
        id="team"
        className="scroll-mt-16 border-y bg-muted/40 py-16"
        aria-labelledby="team-title"
      >
        <div className="container-page">
          <SectionHeading
            eyebrow="Healthcare advisory team"
            title={<span id="team-title">Doctors who guide our decisions</span>}
            description="One specialist from each department advises us on safety and patient care."
          />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {advisoryTeam.map(({ doctor, focus }) => (
              <li
                key={doctor._id}
                className="relative flex min-w-0 gap-4 rounded-2xl border bg-card p-5 shadow-sm transition-colors hover:border-primary/40"
              >
                <Image
                  src={doctor.image}
                  alt=""
                  width={80}
                  height={80}
                  className="size-20 shrink-0 rounded-2xl object-cover"
                />
                <div className="min-w-0">
                  <h3 className="font-semibold">
                    {/* The link covers the whole card */}
                    <Link href={`/doctors/${doctor._id}`} className="after:absolute after:inset-0">
                      {doctor.name}
                    </Link>
                  </h3>
                  <p className="text-sm text-primary">{doctor.department.name}</p>
                  <p className="mt-2 text-sm leading-snug text-muted-foreground">{focus}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {doctor.experienceYears} years of experience
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Partner medical centers, grouped by city */}
      <section id="partners" className="scroll-mt-16 pt-16" aria-labelledby="partners-title">
        <div className="container-page">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Partner medical centers"
              title={
                <span id="partners-title">
                  {clinics.length} centers in {cities.length} cities
                </span>
              }
            />
            <Button variant="outline" size="lg" className="shrink-0 self-start sm:self-auto" asChild>
              <Link href="/clinics-departments#clinics">
                See all clinics <ArrowRight />
              </Link>
            </Button>
          </div>
          <dl className="mt-10 divide-y border-y">
            {cities.map((city) => (
              <div key={city} className="grid gap-3 py-5 sm:grid-cols-[10rem_1fr]">
                <dt className="font-heading text-lg font-semibold">{city}</dt>
                <dd className="flex flex-wrap gap-x-6 gap-y-2">
                  {clinics
                    .filter((clinic) => clinic.city === city)
                    .map((clinic) => (
                      <Link
                        key={clinic._id}
                        href={`/doctors${toQueryString({ search: clinic.name })}`}
                        className="text-muted-foreground hover:text-primary hover:underline"
                      >
                        {clinic.name}
                      </Link>
                    ))}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-14 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-heading text-2xl font-semibold text-balance">
              Ready to see a specialist?
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/doctors">
                  Find a specialist <ArrowRight />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/register?role=operator">Join as a doctor</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
