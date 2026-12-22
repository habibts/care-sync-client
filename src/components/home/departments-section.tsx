import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AiHelpBanner } from "@/components/shared/ai-help-banner";
import { DepartmentTile } from "@/components/shared/department-icon";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { departments } from "@/data/sample-data";

/**
 * Dynamic Section 2: browse doctors by medical department.
 * Uses sample data for now; later this reads GET /api/departments
 * (with a live doctor count per department).
 * Each card links to the All Doctors page, pre-filtered by that department.
 */
export function DepartmentsSection() {
  return (
    <section className="bg-muted py-16 sm:py-24" aria-labelledby="departments-title">
      <div className="container-page">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            id="departments-title"
            title="Which kind of doctor do you need?"
            description="Start with the department that treats your problem."
          />
          <Link href="/clinics-departments" className="text-link shrink-0">
            Compare departments and clinics
          </Link>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {departments.map((department, index) => (
            <Reveal as="li" key={department._id} delay={(index % 3) * 90}>
              <Link
                href={`/doctors?department=${department.slug}`}
                className="group surface surface-hover flex h-full gap-4 p-5 outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6"
              >
                <DepartmentTile slug={department.slug} className="size-14 [&_svg]:size-7" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <h3 className="text-xl">{department.name}</h3>
                  <p className="mt-1 mb-4 text-sm text-muted-foreground">
                    {department.commonConditions.join(", ")}
                  </p>
                  <span className="mt-auto flex items-center gap-1.5 text-sm font-semibold text-primary">
                    See {department.doctorCount} doctors
                    <ArrowRight
                      className="size-4 transition-transform duration-300 group-hover:translate-x-1.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>

        <Reveal className="mt-5">
          <AiHelpBanner />
        </Reveal>
      </div>
    </section>
  );
}
