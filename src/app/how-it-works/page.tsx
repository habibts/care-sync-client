import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { appointmentStatuses, doctorSteps, faqs, patientSteps } from "@/data/how-it-works";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "How to find a specialist, book a guaranteed slot, pay securely and get your prescription on CareSync, plus a guide for doctors.",
};

export default function HowItWorksPage() {
  return (
    <>
      <PageHeader
        title="How CareSync works"
        description="Find a doctor, pick an open time, pay online and have your consultation. Here is what happens at each step."
      >
        <Button size="lg" asChild>
          <Link href="/doctors">Find a specialist</Link>
        </Button>
        <a href="#doctors" className="text-link">
          I&apos;m a doctor
        </a>
      </PageHeader>

      {/* Patient guide */}
      <section className="container-page" aria-label="Booking a visit">
        <ol className="grid gap-4 lg:gap-5">
          {patientSteps.map((step, index) => (
            <Reveal
              as="li"
              key={step.title}
              className="group surface grid gap-x-8 gap-y-4 p-5 sm:grid-cols-[4rem_1fr] sm:p-8 lg:grid-cols-[5rem_1fr_1fr]"
            >
              <span
                className="grid size-16 place-items-center rounded-xl bg-secondary font-heading text-3xl font-semibold text-secondary-foreground transition-[scale,background-color,color] duration-300 group-hover:scale-105 group-hover:bg-primary group-hover:text-primary-foreground"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <div>
                <h2 className="text-2xl">{step.title}</h2>
                <p className="mt-2 text-pretty">{step.description}</p>
              </div>
              <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground marker:text-primary sm:col-start-2 lg:col-start-3 lg:pt-1">
                {step.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Appointment statuses */}
      <section className="mt-16 bg-muted py-16 sm:mt-20 sm:py-20" aria-labelledby="status-title">
        <div className="container-page grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.6fr]">
          <SectionHeading
            id="status-title"
            title="What each status means"
            description="Every appointment in your dashboard shows one of these, so you always know where it stands."
          />
          <dl className="surface divide-y px-5 sm:px-6">
            {appointmentStatuses.map(({ status, meaning }) => (
              <div
                key={status}
                className="grid gap-x-4 gap-y-1.5 py-4 sm:grid-cols-[8rem_1fr] sm:items-baseline"
              >
                <dt>
                  <StatusBadge status={status} />
                </dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Doctor guide */}
      <section
        id="doctors"
        className="container-page scroll-mt-16 py-16 sm:py-24"
        aria-labelledby="doctors-title"
      >
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <SectionHeading
              id="doctors-title"
              title="If you're a doctor"
              description="Set your own times and fees. Patients book and pay before the visit."
            />
            <Button size="lg" className="mt-6" asChild>
              <Link href="/register?role=operator">Join as a doctor</Link>
            </Button>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2">
            {doctorSteps.map((step, index) => (
              <Reveal
                as="li"
                key={step.title}
                delay={(index % 2) * 90}
                className="surface p-5 sm:p-6"
              >
                <h3 className="text-xl">
                  <span className="text-primary">{index + 1}.</span> {step.title}
                </h3>
                <p className="mt-1.5 text-pretty text-muted-foreground">{step.description}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ: native <details>, so it works with a keyboard and without JavaScript */}
      <section id="faq" className="container-page scroll-mt-20" aria-labelledby="faq-title">
        <div className="max-w-3xl">
          <h2 id="faq-title" className="text-2xl sm:text-3xl">
            Common questions
          </h2>
          <div className="mt-6 grid gap-3">
            {faqs.map((faq) => (
              <details key={faq.question} className="group surface px-5 transition-colors open:border-primary/40 hover:border-primary/40">
                <summary className="flex cursor-pointer list-none items-baseline justify-between gap-6 rounded-sm py-4 font-semibold outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <Plus
                    className="size-4.5 shrink-0 translate-y-0.5 text-muted-foreground transition-transform group-open:rotate-45"
                    aria-hidden="true"
                  />
                </summary>
                <p className="pr-10 pb-5 text-pretty text-muted-foreground">{faq.answer}</p>
              </details>
            ))}
          </div>
          <p className="mt-6">
            Can&apos;t find your answer?{" "}
            <Link href="/contact" className="text-link">
              Contact support
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
