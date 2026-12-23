type SearchParams = Record<string, string | string[] | undefined>;

export interface TableQuery {
  view: string;
  query: string;
  page: number;
}

/** Reads ?view=, ?q= and ?page= from the URL. An unknown view falls back to the first one. */
export function readTableQuery(params: SearchParams, views: { value: string }[]): TableQuery {
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const view = views.find((v) => v.value === params.view)?.value ?? views[0].value;
  const page = Number(params.page);
  return { query, view, page: Number.isSafeInteger(page) && page > 0 ? page : 1 };
}

/** The other way around: "/dashboard/admin/users?view=patient&q=sadia&page=2" */
export function toTableHref(path: string, { view, query, page }: TableQuery) {
  const params = new URLSearchParams({
    view,
    ...(query && { q: query }),
    ...(page > 1 && { page: String(page) }),
  });
  return `${path}?${params}`;
}
