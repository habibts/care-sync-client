import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { appointmentStatuses, doctorSteps, faqs, patientSteps } from "@/data/how-it-works";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "How to find a specialist, book a guaranteed slot, pay securely and get your prescription on CareSync, plus a guide for doctors.",
};

export default function HowItWorksPage() {
  return (
    <>
      <PageHeader
        eyebrow="How it works"
        title="Book a specialist in four steps"
        description="Find a doctor, pick an open time, pay online and have your consultation. Here is what happens at each step."
      >
        <div className="flex flex-wrap gap-3">
          <Button size="lg" asChild>
            <Link href="/doctors">
              Find a specialist <ArrowRight />
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <a href="#doctors">I&apos;m a doctor</a>
          </Button>
        </div>
      </PageHeader>

      {/* Patient guide */}
      <section className="py-16" aria-labelledby="patients-title">
        <div className="container-page">
          <SectionHeading
            eyebrow="For patients"
            title={<span id="patients-title">From search to prescription</span>}
          />
          <ol className="mt-10 divide-y rounded-2xl border bg-card shadow-sm">
            {patientSteps.map((step, index) => (
              <li key={step.title} className="grid gap-5 p-6 md:grid-cols-[1fr_1fr] md:gap-10 sm:p-8">
                <div className="flex gap-5">
                  <span className="relative grid size-13 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                    <step.icon className="size-6" aria-hidden="true" />
                    <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-brand-gradient text-xs font-bold text-primary-foreground">
                      {index + 1}
                    </span>
                  </span>
                  <div>
                    <h3 className="text-xl font-semibold">{step.title}</h3>
                    <p className="mt-2 leading-relaxed text-muted-foreground">{step.description}</p>
                  </div>
                </div>
                <ul className="space-y-2.5 md:border-l md:pl-10">
                  {step.details.map((detail) => (
                    <li key={detail} className="flex gap-2.5 text-sm leading-relaxed">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                      {detail}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Appointment statuses */}
      <section className="border-y bg-muted/40 py-16" aria-labelledby="status-title">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <SectionHeading
            eyebrow="Your booking"
            title={<span id="status-title">What each status means</span>}
            description="Every appointment in your dashboard shows one of these, so you always know where it stands."
          />
          <dl className="divide-y rounded-2xl border bg-card px-6 shadow-sm">
            {appointmentStatuses.map((status) => (
              <div key={status.label} className="grid gap-2 py-5 sm:grid-cols-[8rem_1fr] sm:gap-4">
                <dt>
                  <span
                    className={cn(
                      "inline-block rounded-full px-2.5 py-0.5 text-sm font-medium",
                      status.className,
                    )}
                  >
                    {status.label}
                  </span>
                </dt>
                <dd className="text-sm leading-relaxed text-muted-foreground">{status.meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Doctor guide */}
      <section id="doctors" className="scroll-mt-16 py-16" aria-labelledby="doctors-title">
        <div className="container-page">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="For doctors"
              title={<span id="doctors-title">Run your practice on CareSync</span>}
            />
            <Button size="lg" className="shrink-0 self-start sm:self-auto" asChild>
              <Link href="/register?role=operator">
                Join as a doctor <ArrowRight />
              </Link>
            </Button>
          </div>
          <ol className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {doctorSteps.map((step, index) => (
              <li key={step.title} className="border-t-2 border-primary/30 pt-5">
                <step.icon className="size-6 text-primary" aria-hidden="true" />
                <h3 className="mt-4 font-semibold">
                  {index + 1}. {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ: native <details>, so it works with a keyboard and without JavaScript */}
      <section id="faq" className="scroll-mt-16 border-t pt-16" aria-labelledby="faq-title">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionHeading eyebrow="FAQ" title={<span id="faq-title">Common questions</span>} />
            <p className="mt-4 text-muted-foreground">
              Can&apos;t find your answer?{" "}
              <Link href="/contact" className="font-medium text-primary hover:underline">
                Contact support
              </Link>
            </p>
          </div>
          <div className="divide-y rounded-2xl border bg-card px-6 shadow-sm">
            {faqs.map((faq) => (
              <details key={faq.question} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md py-5 font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronDown
                    className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="pb-5 text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
