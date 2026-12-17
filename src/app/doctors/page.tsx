import type { Metadata } from "next";
import Link from "next/link";
import { Bot, SearchX } from "lucide-react";
import { ActiveFilters } from "@/components/doctors/active-filters";
import { DoctorFilterPanel, DoctorsToolbar } from "@/components/doctors/doctor-filters";
import { Pagination } from "@/components/doctors/pagination";
import { DoctorCard } from "@/components/shared/doctor-card";
import { Button } from "@/components/ui/button";
import { allDoctors, departments } from "@/data/sample-data";
import { parseDoctorQuery, queryDoctors, toQueryString } from "@/lib/doctor-query";

export const metadata: Metadata = {
  title: "Find Specialists",
  description:
    "Search verified specialists across Bangladesh by department, city, fee, rating and consultation type, then book a guaranteed slot.",
};

// Options for the filter controls. Later these come from GET /api/departments and the API.
const departmentOptions = departments.map((d) => ({ value: d.slug, label: d.name }));
const cityOptions = [...new Set(allDoctors.map((doctor) => doctor.city))].sort();

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = parseDoctorQuery(await searchParams);

  // Ignore an unknown department, and match the city regardless of letter case
  // (the home page search lets people type "dhaka" or "Dhaka").
  const department = departments.find((d) => d.slug === query.department);
  if (!department) query.department = "";
  const city = cityOptions.find((c) => c.toLowerCase() === query.city.toLowerCase());
  if (city) query.city = city;
  const cities = query.city && !city ? [...cityOptions, query.city] : cityOptions;

  const result = queryDoctors(allDoctors, query);
  const activeFilterCount = [
    query.search,
    query.department,
    query.city,
    query.mode,
    query.fee,
    query.rating,
  ].filter(Boolean).length;

  return (
    <>
      {/* Page header */}
      <section className="border-b bg-muted/40">
        <div className="container-page py-12">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">
            Find specialists
          </p>
          <h1 className="mt-3 text-3xl font-bold text-balance sm:text-4xl">
            {department ? `${department.name} specialists` : "All verified specialists"}
            {query.city && ` in ${query.city}`}
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Compare doctors by fee, rating and availability, then book a guaranteed slot in person
            or online.
          </p>
        </div>
      </section>

      <div className="container-page grid gap-8 py-10 lg:grid-cols-[17rem_1fr]">
        {/* Sidebar filters (desktop) */}
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-24 rounded-2xl border bg-card p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Filters</h2>
              {activeFilterCount > 0 && (
                <Link
                  href={`/doctors${toQueryString({ sort: query.sort })}`}
                  scroll={false}
                  replace
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Reset
                </Link>
              )}
            </div>
            <DoctorFilterPanel query={query} departments={departmentOptions} cities={cities} />
          </div>
        </aside>

        {/* Results */}
        <div className="min-w-0 space-y-5">
          <DoctorsToolbar
            query={query}
            departments={departmentOptions}
            cities={cities}
            total={result.total}
            activeFilterCount={activeFilterCount}
          />
          <ActiveFilters query={query} departmentName={department?.name} />

          <p className="text-sm text-muted-foreground" aria-live="polite">
            {result.total === 0 ? (
              "No specialists found"
            ) : (
              <>
                Showing <span className="font-medium text-foreground">{result.from}</span>–
                <span className="font-medium text-foreground">{result.to}</span> of{" "}
                <span className="font-medium text-foreground">{result.total}</span>{" "}
                {result.total === 1 ? "specialist" : "specialists"}
              </>
            )}
          </p>

          {result.total === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
                <SearchX className="size-7" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-xl font-semibold">No specialists match your filters</h2>
              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                Try removing a filter, searching a nearby city, or ask the AI Health Assistant which
                specialist suits your symptoms.
              </p>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Button variant="outline" size="lg" asChild>
                  <Link href="/doctors" replace>
                    Clear all filters
                  </Link>
                </Button>
                <Button size="lg" asChild>
                  <Link href="/ai-assistant">
                    <Bot /> Ask the AI Assistant
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {result.doctors.map((doctor) => (
                <DoctorCard key={doctor._id} doctor={doctor} />
              ))}
            </div>
          )}

          <div className="pt-4">
            <Pagination query={query} page={result.page} totalPages={result.totalPages} />
          </div>
        </div>
      </div>
    </>
  );
}
