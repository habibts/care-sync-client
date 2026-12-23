// Reads data from our Express server (care-sync-server). For pages on the server;
// the shapes in types/index.ts match what the API sends.

import { cache } from "react";
import { headers } from "next/headers";
import { connection } from "next/server";
import { auth } from "@/lib/auth";
import { toApiParams, type DoctorQuery } from "@/lib/doctor-query";
import type {
  ActionResult,
  Appointment,
  Clinic,
  Department,
  DoctorProfile,
  DoctorSlot,
  DoctorSummary,
  Payment,
  PaymentStatus,
} from "@/types";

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

interface ApiAnswer<T> {
  data: T;
  meta?: PageMeta;
}

async function request<T>(path: string, options: RequestInit): Promise<ApiAnswer<T>> {
  const response = await fetch(`${API_URL}/api${path}`, {
    ...options,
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

/** `keepFor` is how many seconds an answer may be reused. Leave it out for always fresh data. */
async function get<T>(path: string, keepFor = 0) {
  // Wait for a real visitor, so `npm run build` works without the API running
  await connection();
  return request<T>(path, { next: { revalidate: keepFor } });
}

/** The logged-in person's token for the API. cache() means one token per page. */
const getToken = cache(async () => {
  try {
    return (await auth.api.getToken({ headers: await headers() })).token;
  } catch (cause) {
    if ((cause as { statusCode?: number }).statusCode !== 401) throw cause;
    throw new ApiRequestError(401, "Please log in to continue.");
  }
});

/** A request as the logged-in person. The answer is never kept, because it's private. */
export async function requestAsUser<T>(path: string, method = "GET", body?: unknown) {
  return request<T>(path, {
    method,
    headers: { Authorization: `Bearer ${await getToken()}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
}

/** For buttons and forms: runs a change and says what went wrong, instead of an error page. */
export async function toResult<T>(change: Promise<ApiAnswer<T>>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: (await change).data };
  } catch (error) {
    // The API's own messages are written for people
    if (error instanceof ApiRequestError) return { ok: false, message: error.message };
    console.error(error);
    return { ok: false, message: "We couldn't reach the server. Please try again in a moment." };
  }
}

/** null instead of an error when there is no such thing (400: the address doesn't hold a real id) */
async function orNull<T>(answer: Promise<ApiAnswer<T>>): Promise<T | null> {
  try {
    return (await answer).data;
  } catch (error) {
    if (error instanceof ApiRequestError && [400, 404].includes(error.status)) return null;
    throw error;
  }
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
export const getDoctor = cache((id: string) =>
  orNull(get<DoctorProfile>(`/doctors/${encodeURIComponent(id)}`)),
);

/** A doctor's coming times, soonest first. Booked ones are included. */
export const getDoctorSlots = async (id: string) =>
  (await get<DoctorSlot[]>(`/doctors/${encodeURIComponent(id)}/slots`)).data;

/* The logged-in patient's own data */

/** Coming visits first (soonest on top), then earlier ones (newest on top) */
export const getMyAppointments = async () =>
  (await requestAsUser<Appointment[]>("/appointments/me")).data;

/** null if it doesn't exist or belongs to someone else */
export const getMyAppointment = (id: string) =>
  orNull(requestAsUser<Appointment>(`/appointments/${encodeURIComponent(id)}`));

export const getMyPayments = async () => (await requestAsUser<Payment[]>("/payments/me")).data;

/** null if it doesn't exist or belongs to someone else */
export const getMyPayment = (id: string) =>
  orNull(requestAsUser<Payment>(`/payments/${encodeURIComponent(id)}`));

interface ConfirmedPayment {
  _id: string;
  appointment: string; // the appointment's ID
  status: PaymentStatus;
  amount: number;
}

/**
 * Asks the API to check with Stripe whether a payment is done. Safe to repeat.
 * null: no such payment. "unknown": Stripe didn't answer, so we can't tell yet.
 */
export async function confirmPayment(sessionId: string) {
  try {
    return await orNull(requestAsUser<ConfirmedPayment>("/payments/confirm", "POST", { sessionId }));
  } catch (error) {
    console.error(error);
    return "unknown";
  }
}
