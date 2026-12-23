// Reads data from our Express server (care-sync-server). For pages on the server;
// the shapes in types/index.ts match what the API sends.

import { cache } from "react";
import { connection } from "next/server";
import { toApiParams, type DoctorQuery } from "@/lib/doctor-query";
import type { Clinic, Department, DoctorProfile, DoctorSummary } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** `keepFor` is how many seconds an answer may be reused. Leave it out for always fresh data. */
async function get<T>(path: string, keepFor = 0): Promise<{ data: T; meta?: PageMeta }> {
  // Wait for a real visitor, so `npm run build` works without the API running
  await connection();

  const response = await fetch(`${API_URL}/api${path}`, {
    next: { revalidate: keepFor },
    signal: AbortSignal.timeout(10_000),
  }).catch((cause) => {
    throw new Error(`No answer from the API at ${API_URL}. Is care-sync-server running?`, { cause });
  });

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiRequestError(response.status, body?.message ?? `The API answered ${response.status}`);
  }
  return body;
}

const FIVE_MINUTES = 5 * 60;

export const getDepartments = async () =>
  (await get<Department[]>("/departments", FIVE_MINUTES)).data;

export const getClinics = async () => (await get<Clinic[]>("/clinics", FIVE_MINUTES)).data;

/** One page of doctors that match the search and filters */
export async function getDoctors(query: Partial<DoctorQuery> & { limit?: number }) {
  const { data, meta } = await get<DoctorSummary[]>(`/doctors?${toApiParams(query)}`);
  return { doctors: data, total: meta!.total, page: meta!.page, totalPages: meta!.totalPages };
}

/** A doctor's full profile, or null if there is no such doctor. cache() means one request per page. */
export const getDoctor = cache(async (id: string): Promise<DoctorProfile | null> => {
  try {
    return (await get<DoctorProfile>(`/doctors/${encodeURIComponent(id)}`)).data;
  } catch (error) {
    // 400: the address doesn't hold a real id
    if (error instanceof ApiRequestError && [400, 404].includes(error.status)) return null;
    throw error;
  }
});
