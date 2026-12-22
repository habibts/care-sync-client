import Link from "next/link";
import { X } from "lucide-react";
import {
  type DoctorQuery,
  feeRanges,
  modeOptions,
  ratingOptions,
  toQueryString,
} from "@/lib/doctor-query";

type FilterKey = "search" | "department" | "city" | "mode" | "fee" | "rating";

/**
 * Removable tags for every filter in use, plus "Clear all".
 * They are plain links, so they work even before JavaScript loads.
 */
export function ActiveFilters({
  query,
  departmentName,
}: {
  query: DoctorQuery;
  departmentName?: string;
}) {
  const chips: { key: FilterKey; label: string }[] = [];
  if (query.search) chips.push({ key: "search", label: `“${query.search}”` });
  if (query.department) chips.push({ key: "department", label: departmentName ?? query.department });
  if (query.city) chips.push({ key: "city", label: query.city });
  if (query.mode) {
    chips.push({ key: "mode", label: modeOptions.find((o) => o.value === query.mode)!.label });
  }
  if (query.fee) chips.push({ key: "fee", label: feeRanges.find((o) => o.value === query.fee)!.label });
  if (query.rating) {
    chips.push({
      key: "rating",
      label: `Rating ${ratingOptions.find((o) => o.value === query.rating)!.label}`,
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={`/doctors${toQueryString({ ...query, [chip.key]: "", page: 1 })}`}
          scroll={false}
          replace
          className="inline-flex items-center gap-1.5 rounded-sm bg-secondary py-1 pr-2 pl-2.5 text-sm font-medium text-secondary-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`Remove filter: ${chip.label}`}
        >
          {chip.label}
          <X className="size-3.5" aria-hidden="true" />
        </Link>
      ))}
      <Link
        href={`/doctors${toQueryString({ sort: query.sort })}`}
        scroll={false}
        replace
        className="text-link ml-1.5 text-sm"
      >
        Clear all
      </Link>
    </div>
  );
}
