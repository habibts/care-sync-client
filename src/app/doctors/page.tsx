import type { Metadata } from "next";
import Link from "next/link";
import { ActiveFilters } from "@/components/doctors/active-filters";
import { DoctorFilterPanel, DoctorsToolbar } from "@/components/doctors/doctor-filters";
import { DoctorCard } from "@/components/shared/doctor-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { getDepartments, getDoctors } from "@/lib/api";
import { PAGE_SIZE, parseDoctorQuery, toQueryString } from "@/lib/doctor-query";

export const metadata: Metadata = {
  title: "Find Specialists",
  description:
    "Search verified specialists across Bangladesh by department, city, fee, rating and consultation type, then book a guaranteed slot.",
};

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = parseDoctorQuery(await searchParams);

  // Options for the filter controls
  const departments = await getDepartments();
  const departmentOptions = departments.map((d) => ({ value: d.slug, label: d.name }));
  const cityOptions = [...new Set(departments.flatMap((d) => d.cities))].sort();

  // Ignore an unknown department, and match the city regardless of letter case
  // (the home page search lets people type "dhaka" or "Dhaka").
  const department = departments.find((d) => d.slug === query.department);
  if (!department) query.department = "";
  const city = cityOptions.find((c) => c.toLowerCase() === query.city.toLowerCase());
  if (city) query.city = city;
  const cities = query.city && !city ? [...cityOptions, query.city] : cityOptions;

  const result = await getDoctors(query);
  const firstShown = (result.page - 1) * PAGE_SIZE + 1;
  const activeFilterCount = [
    query.search,
    query.department,
    query.city,
    query.mode,
    query.fee,
    query.rating,
  ].filter(Boolean).length;

  const heading = department ? `${department.name} doctors` : "Find a specialist";

  return (
    <div className="container-page pt-8 sm:pt-12">
      <h1 className="text-3xl sm:text-4xl">
        {heading}
        {query.city && ` in ${query.city}`}
      </h1>

      <div className="mt-6 grid gap-x-12 sm:mt-8 lg:grid-cols-[15rem_1fr]">
        {/* Sidebar filters (desktop) */}
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-16 -mx-1 -mt-1 max-h-[calc(100dvh-4rem)] overflow-y-auto px-1 pt-1 pb-6">
            <div className="flex h-11 items-center justify-between">
              <h2 className="text-lg">Filters</h2>
              {activeFilterCount > 0 && (
                <Link
                  href={`/doctors${toQueryString({ sort: query.sort })}`}
                  scroll={false}
                  replace
                  className="text-link text-sm"
                >
                  Reset
                </Link>
              )}
            </div>
            <div className="mt-4">
              <DoctorFilterPanel query={query} departments={departmentOptions} cities={cities} />
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="min-w-0">
          <DoctorsToolbar
            query={query}
            departments={departmentOptions}
            cities={cities}
            total={result.total}
            activeFilterCount={activeFilterCount}
          />

          <div className="mt-4 mb-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {result.total === 0
                ? "No doctors found"
                : `${firstShown}–${firstShown + result.doctors.length - 1} of ${result.total} ${result.total === 1 ? "doctor" : "doctors"}`}
            </p>
            <ActiveFilters query={query} departmentName={department?.name} />
          </div>

          {result.total === 0 ? (
            <EmptyState
              title="No doctors match these filters"
              description="Remove a filter or try a nearby city. If you're not sure which specialist you need, the AI Health Assistant can suggest one from your symptoms."
            >
              <Button size="lg" asChild>
                <Link href="/doctors" replace>
                  Clear all filters
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/ai-assistant">Ask the AI Assistant</Link>
              </Button>
            </EmptyState>
          ) : (
            <ul className="grid gap-4">
              {result.doctors.map((doctor, index) => (
                <li
                  key={doctor._id}
                  className="animate-enter"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <DoctorCard doctor={doctor} />
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6">
            <Pagination
              hrefFor={(page) => `/doctors${toQueryString({ ...query, page })}`}
              page={result.page}
              totalPages={result.totalPages}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
