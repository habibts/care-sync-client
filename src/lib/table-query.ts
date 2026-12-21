type SearchParams = Record<string, string | string[] | undefined>;

/** Reads ?view= and ?q= from the URL. An unknown view falls back to the first one. */
export function readTableQuery(params: SearchParams, views: { value: string }[]) {
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const view = views.find((v) => v.value === params.view)?.value ?? views[0].value;
  return { query, view };
}

/** True when any of the texts contains the search text, ignoring capital letters. */
export function matchesQuery(query: string, ...texts: (string | undefined)[]) {
  const wanted = query.toLowerCase();
  return texts.some((text) => text?.toLowerCase().includes(wanted));
}
