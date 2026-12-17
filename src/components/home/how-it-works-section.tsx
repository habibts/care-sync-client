import Link from "next/link";
import { ArrowRight, CalendarCheck, CreditCard, type LucideIcon, Search, Video } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";

type Step = {
  icon: LucideIcon;
  title: string;
  description: string;
  tag: string;
};

// The four stages of a booking, from search to consultation.
const steps: Step[] = [
  {
    icon: Search,
    title: "Find the right specialist",
    description:
      "Search by department, city, fee or rating, or describe your symptoms to the AI assistant for a suggestion.",
    tag: "AI-guided search",
  },
  {
    icon: CalendarCheck,
    title: "Pick a guaranteed slot",
    description:
      "See real-time availability and lock a time that suits you. Each slot can only be booked by one patient.",
    tag: "No double booking",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    description:
      "Pay the consultation fee with bKash, Nagad, cards or net banking through SSLCommerz. Your booking is confirmed instantly.",
    tag: "SSLCommerz secured",
  },
  {
    icon: Video,
    title: "Consult and follow up",
    description:
      "Visit the clinic or join an online consultation, then find your prescription and visit history in your dashboard.",
    tag: "In-person or online",
  },
];

/**
 * Static section: the 4-step booking journey.
 * Desktop: four columns joined by a horizontal line.
 * Mobile: a vertical timeline with the line on the left.
 */
export function HowItWorksSection() {
  return (
    <section className="py-20" aria-labelledby="how-it-works-title">
      <div className="container-page">
        <SectionHeading
          align="center"
          eyebrow="How CareSync works"
          title={<span id="how-it-works-title">From symptom to consultation in four steps</span>}
          description="No phone queues and no waiting-room guesswork. Book a confirmed appointment with a verified specialist in minutes."
        />

        <ol className="relative mt-14 grid gap-10 lg:grid-cols-4 lg:gap-8">
          {/* Desktop: one horizontal line behind the icon tiles.
              The tiles have a solid background, so the line appears to join them. */}
          <span
            className="absolute top-7 right-[12.5%] left-[12.5%] hidden h-px bg-linear-to-r from-primary/50 to-highlight/50 lg:block"
            aria-hidden="true"
          />

          {steps.map((step, index) => (
            <li key={step.title} className="relative">
              {/* Mobile: a short line from this icon down to the next one (none after the last step).
                  -bottom-10 matches the gap-10 between steps. */}
              {index < steps.length - 1 && (
                <span
                  className="absolute top-14 -bottom-10 left-7 w-px bg-linear-to-b from-primary/50 to-highlight/50 lg:hidden"
                  aria-hidden="true"
                />
              )}
              <Reveal
                delay={index * 0.1}
                className="flex gap-5 lg:flex-col lg:items-center lg:text-center"
              >
                <span className="relative grid size-14 shrink-0 place-items-center rounded-2xl border bg-card text-primary shadow-sm">
                  <step.icon className="size-6" aria-hidden="true" />
                  <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-brand-gradient text-xs font-bold text-primary-foreground shadow-md ring-2 ring-background">
                    {index + 1}
                  </span>
                </span>

                <div className="lg:mt-6">
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Step {index + 1}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                  <span className="mt-3 inline-block rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                    {step.tag}
                  </span>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal className="mt-14 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button size="lg" className="w-full sm:w-auto" asChild>
            <Link href="/doctors">
              Find a specialist <ArrowRight />
            </Link>
          </Button>
          <Button variant="outline" size="lg" className="w-full sm:w-auto" asChild>
            <Link href="/how-it-works">Read the full guide</Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
