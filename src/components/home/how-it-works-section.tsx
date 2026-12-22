import Link from "next/link";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { patientSteps as steps } from "@/data/how-it-works";

/** Static section: the 4-step booking journey, read from left to right. */
export function HowItWorksSection() {
  return (
    <section
      className="bg-board py-16 text-board-foreground sm:py-24"
      aria-labelledby="how-it-works-title"
    >
      <div className="container-page">
        <SectionHeading id="how-it-works-title" title="How booking works" />

        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {steps.map((step, index) => (
            <Reveal as="li" key={step.title} delay={index * 120}>
              <div className="group relative h-full rounded-xl border border-board-border bg-white/6 p-6 transition-[background-color,border-color,translate] duration-300 hover:-translate-y-1 hover:border-white/40 hover:bg-white/12">
                {/* The line that leads to the next step */}
                {index < steps.length - 1 && (
                  <span
                    className="absolute top-12 left-full hidden h-0.5 w-5 bg-board-muted/60 lg:block"
                    aria-hidden="true"
                  />
                )}
                <span
                  className="grid size-12 place-items-center rounded-lg bg-board-foreground font-heading text-2xl font-semibold text-board transition-transform duration-300 group-hover:scale-110"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <h3 className="mt-5 text-xl">{step.title}</h3>
                <p className="mt-2 text-sm text-pretty text-board-muted">{step.description}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        <p className="mt-9 text-board-muted">
          <Link
            href="/how-it-works"
            className="rounded-sm font-medium text-board-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-board-foreground"
          >
            Read the full guide
          </Link>
          , including what happens if you cancel.
        </p>
      </div>
    </section>
  );
}
