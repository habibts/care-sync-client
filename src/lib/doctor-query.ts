// Search, filter, sort and pagination rules for the All Doctors page.
// Every filter lives in the URL (e.g. /doctors?department=cardiology&city=Dhaka&page=2),
// so results can be shared, bookmarked and reloaded.
// For now this runs on sample data; later the same query string is sent to GET /api/doctors
// and the Express server applies these rules in MongoDB.

import type { DoctorSummary } from "@/types";

export const PAGE_SIZE = 6;

export const feeRanges = [
  { value: "under-1000", label: "Under ৳1,000", min: 0, max: 999 },
  { value: "1000-1500", label: "৳1,000 – ৳1,500", min: 1000, max: 1500 },
  { value: "above-1500", label: "Above ৳1,500", min: 1501, max: Infinity },
] as const;

export const ratingOptions = [
  { value: "4.5", label: "4.5 & up" },
  { value: "4", label: "4.0 & up" },
] as const;

export const modeOptions = [
  { value: "online", label: "Online" },
  { value: "in-person", label: "In-person" },
] as const;

export const sortOptions = [
  { value: "recommended", label: "Recommended" },
  { value: "rating", label: "Highest rated" },
  { value: "fee-asc", label: "Fee: low to high" },
  { value: "fee-desc", label: "Fee: high to low" },
  { value: "experience", label: "Most experienced" },
  { value: "available", label: "Earliest available" },
] as const;

export type DoctorQuery = {
  search: string;
  department: string;
  city: string;
  mode: string;
  fee: string;
  rating: string;
  sort: string;
  page: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

const isOneOf = (value: string, options: readonly { value: string }[]) =>
  options.some((option) => option.value === value);

/** Reads the URL's search params, ignoring anything invalid (a bad value means "no filter"). */
export function parseDoctorQuery(params: SearchParams): DoctorQuery {
  const mode = first(params.mode);
  const fee = first(params.fee);
  const rating = first(params.rating);
  const sort = first(params.sort);
  const page = Number.parseInt(first(params.page), 10);

  return {
    search: first(params.search).slice(0, 80),
    department: first(params.department),
    city: first(params.city).slice(0, 40),
    mode: isOneOf(mode, modeOptions) ? mode : "",
    fee: isOneOf(fee, feeRanges) ? fee : "",
    rating: isOneOf(rating, ratingOptions) ? rating : "",
    sort: isOneOf(sort, sortOptions) ? sort : "recommended",
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

/** Builds "?a=1&b=2" from a query, leaving out defaults and empty values. */
export function toQueryString(query: Partial<DoctorQuery>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === "" || value === undefined) continue;
    if (key === "sort" && value === "recommended") continue;
    if (key === "page" && value === 1) continue;
    params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

const sorters: Record<string, (a: DoctorSummary, b: DoctorSummary) => number> = {
  // Recommended: verified first, then rating, then number of reviews
  recommended: (a, b) =>
    Number(b.isVerifiedBadge) - Number(a.isVerifiedBadge) ||
    b.avgRating - a.avgRating ||
    b.reviewCount - a.reviewCount,
  rating: (a, b) => b.avgRating - a.avgRating || b.reviewCount - a.reviewCount,
  "fee-asc": (a, b) => a.consultationFee - b.consultationFee,
  "fee-desc": (a, b) => b.consultationFee - a.consultationFee,
  experience: (a, b) => b.experienceYears - a.experienceYears,
  available: (a, b) => Date.parse(a.nextAvailable) - Date.parse(b.nextAvailable),
};

/** Applies search, filters, sort and pagination. Returns one page of results. */
export function queryDoctors(doctors: DoctorSummary[], query: DoctorQuery) {
  const search = query.search.toLowerCase();
  const city = query.city.toLowerCase();
  const feeRange = feeRanges.find((range) => range.value === query.fee);
  const minRating = query.rating ? Number(query.rating) : 0;

  const matches = doctors.filter((doctor) => {
    if (
      search &&
      ![doctor.name, doctor.specialization, doctor.clinic.name, doctor.department.name].some(
        (field) => field.toLowerCase().includes(search),
      )
    ) {
      return false;
    }
    if (query.department && doctor.department.slug !== query.department) return false;
    if (city && doctor.city.toLowerCase() !== city) return false;
    if (query.mode && !doctor.modes.includes(query.mode as DoctorSummary["modes"][number])) {
      return false;
    }
    if (feeRange && (doctor.consultationFee < feeRange.min || doctor.consultationFee > feeRange.max)) {
      return false;
    }
    if (doctor.avgRating < minRating) return false;
    return true;
  });

  matches.sort(sorters[query.sort] ?? sorters.recommended);

  const total = matches.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(query.page, totalPages);
  const start = (page - 1) * PAGE_SIZE;

  return {
    doctors: matches.slice(start, start + PAGE_SIZE),
    total,
    page,
    totalPages,
    from: total === 0 ? 0 : start + 1,
    to: Math.min(start + PAGE_SIZE, total),
  };
}
