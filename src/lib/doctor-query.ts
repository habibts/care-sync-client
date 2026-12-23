// Search, filter, sort and pagination rules for the All Doctors page.
// Every filter lives in the URL (e.g. /doctors?department=cardiology&city=Dhaka&page=2),
// so results can be shared, bookmarked and reloaded.
// The Express server does the searching itself, in MongoDB (GET /api/doctors).

export const PAGE_SIZE = 6;

export const feeRanges = [
  { value: "under-1000", label: "Under ৳1,000", minFee: undefined, maxFee: 999 },
  { value: "1000-1500", label: "৳1,000 – ৳1,500", minFee: 1000, maxFee: 1500 },
  { value: "above-1500", label: "Above ৳1,500", minFee: 1501, maxFee: undefined },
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

/** Turns the website's query into the API's, e.g. fee=1000-1500 into minFee=1000&maxFee=1500 */
export function toApiParams({
  fee,
  rating,
  limit = PAGE_SIZE,
  ...query
}: Partial<DoctorQuery> & { limit?: number }) {
  const range = feeRanges.find(({ value }) => value === fee);
  const values = {
    ...query,
    minFee: range?.minFee,
    maxFee: range?.maxFee,
    minRating: rating,
    limit,
  };

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  return params;
}
