import Link from "next/link";
import { ArrowRight, ArrowUpRight, Bot } from "lucide-react";
import { DepartmentIcon } from "@/components/shared/department-icon";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { departments } from "@/data/sample-data";

/**
 * Dynamic Section 2: browse doctors by medical department.
 * Uses sample data for now; later this reads GET /api/departments
 * (with a live doctor count per department).
 * Each card links to the All Doctors page, pre-filtered by that department.
 */
export function DepartmentsSection() {
  return (
    <section className="border-y bg-muted/40 py-20" aria-labelledby="departments-title">
      <div className="container-page">
        <SectionHeading
          align="center"
          eyebrow="Browse by department"
          title={<span id="departments-title">Find the right specialist for your concern</span>}
          description="Choose a department to see its verified doctors, consultation fees and the earliest open slots."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((department, index) => (
            <Reveal key={department._id} delay={(index % 3) * 0.08} className="h-full">
              <Link
                href={`/doctors?department=${department.slug}`}
                className="group flex h-full flex-col rounded-2xl border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <div className="flex items-start justify-between gap-4">
                  {/* Icon tile turns into the brand gradient on hover */}
                  <span className="relative grid size-13 shrink-0 place-items-center overflow-hidden rounded-xl bg-secondary text-primary transition-colors duration-300 group-hover:text-primary-foreground">
                    <span className="absolute inset-0 bg-brand-gradient opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <DepartmentIcon name={department.icon} className="relative size-6" />
                  </span>
                  <ArrowUpRight
                    className="size-5 text-muted-foreground transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>

                <h3 className="mt-5 text-xl font-semibold">{department.name}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {department.description}
                </p>

                <ul className="mt-4 mb-5 flex flex-wrap gap-1.5" aria-label="Common conditions">
                  {department.commonConditions.map((condition) => (
                    <li
                      key={condition}
                      className="rounded-full border bg-background px-2.5 py-0.5 text-xs text-muted-foreground"
                    >
                      {condition}
                    </li>
                  ))}
                </ul>

                {/* Footer pushed to the bottom so all cards line up */}
                <p className="mt-auto flex items-center justify-between border-t pt-4 text-sm">
                  <span>
                    <span className="font-semibold text-foreground">{department.doctorCount}</span>{" "}
                    <span className="text-muted-foreground">verified specialists</span>
                  </span>
                  <span className="font-medium text-primary">View doctors</span>
                </p>
              </Link>
            </Reveal>
          ))}
        </div>

        {/* Help for patients who don't know which department they need */}
        <Reveal className="mt-10">
          <div className="flex flex-col items-start gap-5 rounded-2xl border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-highlight/15 text-highlight">
                <Bot className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-heading text-lg font-semibold">Not sure which department you need?</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Describe your symptoms to our AI Health Assistant and get a department suggestion in
                  seconds.
                </p>
              </div>
            </div>
            <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
              <Button variant="outline" size="lg" asChild>
                <Link href="/clinics-departments">All departments</Link>
              </Button>
              <Button size="lg" asChild>
                <Link href="/ai-assistant">
                  Ask the AI Assistant <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
