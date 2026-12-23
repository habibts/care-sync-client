// Reads data from our Express server (care-sync-server). For pages on the server;
// the shapes in types/index.ts match what the API sends.

import { cache } from "react";
import { headers } from "next/headers";
import { connection } from "next/server";
import { auth } from "@/lib/auth";
import { API_URL } from "@/lib/constants";
import { toApiParams, type DoctorQuery } from "@/lib/doctor-query";
import type {
  ActionResult,
  AdminAppointment,
  AdminOverview,
  AdminPayment,
  Appointment,
  Attachment,
  Clinic,
  Department,
  DoctorApplication,
  DoctorNumbers,
  DoctorProfile,
  DoctorReview,
  DoctorSlot,
  DoctorSummary,
  FeaturedReview,
  ManagedDoctor,
  ManagedUser,
  MyDoctorProfile,
  PatientVisit,
  Payment,
  PaymentStatus,
  PublicNumbers,
  SessionUser,
  UserProfile,
} from "@/types";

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

const NORMAL_WAIT = 25_000; // online, the API may have to wake up first
const FILE_WAIT = 45_000; // files are larger, and a slow connection must not break them

async function request<T>(
  path: string,
  options: RequestInit,
  longestWait = NORMAL_WAIT,
): Promise<ApiAnswer<T>> {
  const response = await fetch(`${API_URL}/api${path}`, {
    ...options,
    signal: AbortSignal.timeout(longestWait),
  }).catch((cause) => {
    throw new Error(`No answer from the API at ${API_URL}. Is care-sync-server running?`, { cause });
  });

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiRequestError(response.status, body?.message ?? `The API answered ${response.status}`);
  }
  return body;
}

/** Marks kept answers that count doctors, so an admin's change can throw them away */
export const DOCTOR_TOTALS = "doctor-totals";

/** `keepFor` is how many seconds an answer may be reused. Leave it out for always fresh data. */
async function get<T>(path: string, keepFor = 0) {
  // Wait for a real visitor, so `npm run build` works without the API running
  await connection();
  return request<T>(path, { next: { revalidate: keepFor, tags: keepFor ? [DOCTOR_TOTALS] : [] } });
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

/** Sends one file as the logged-in person. The API reads its bytes and checks what it really is. */
export async function uploadAsUser<T>(path: string, file: File) {
  const options: RequestInit = {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${await getToken()}`,
      "Content-Type": file.type,
      "X-File-Name": encodeURIComponent(file.name),
    },
    body: file,
    cache: "no-store",
  };
  return request<T>(path, options, FILE_WAIT);
}

/** A private file for the logged-in person, or null if they can't open it */
export async function openDocument(id: string) {
  try {
    const response = await fetch(`${API_URL}/api/documents/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${await getToken()}` },
      cache: "no-store",
      signal: AbortSignal.timeout(FILE_WAIT),
    });
    return response.ok ? response : null;
  } catch (error) {
    if (error instanceof ApiRequestError) return null; // not logged in
    throw error;
  }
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

/** The newest reviews patients wrote on CareSync */
export const getDoctorReviews = async (id: string) =>
  (await get<DoctorReview[]>(`/doctors/${encodeURIComponent(id)}/reviews`)).data;

/** The newest good reviews of any doctor */
export const getFeaturedReviews = async () =>
  (await get<FeaturedReview[]>("/reviews/featured", FIVE_MINUTES)).data;

/** The platform's real totals, for the homepage */
export const getPublicNumbers = async () =>
  (await get<PublicNumbers>("/analytics/public", FIVE_MINUTES)).data;

/** The logged-in person's account. Details they haven't filled in are "". */
export async function getMyAccount(): Promise<UserProfile> {
  type Answer = SessionUser & Record<"phone" | "dateOfBirth" | "gender" | "city" | "bio", string | null>;
  const { phone, dateOfBirth, gender, city, bio, ...user } = (await requestAsUser<Answer>("/users/me")).data;
  return {
    ...user,
    phone: phone ?? "",
    dateOfBirth: dateOfBirth ?? "",
    gender: gender ?? "",
    city: city ?? "",
    bio: bio ?? "",
  };
}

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

/* The logged-in doctor's own data. The API only answers doctors an admin has approved. */

/** null until they have sent their application */
export const getMyDoctorProfile = cache(
  async () => (await requestAsUser<MyDoctorProfile | null>("/doctor-profile")).data,
);

/** The medical license they have sent, or null */
export const getMyLicense = async () =>
  (await requestAsUser<Attachment | null>("/doctor-profile/license")).data;

/**
 * For the doctor's pages: null means they aren't approved (yet). The layout then says why,
 * so the page only has to show nothing.
 */
export async function getApprovedDoctor() {
  const profile = await getMyDoctorProfile();
  return profile?.status === "active" ? profile : null;
}

/** Everyone from today on, soonest first, and earlier visits that aren't finished */
export const getMyPatients = async () =>
  (await requestAsUser<PatientVisit[]>("/appointments/doctor")).data;

/** Slots that aren't over yet, soonest first */
export const getMySlots = async () => (await requestAsUser<DoctorSlot[]>("/slots")).data;

export const getMyNumbers = async () =>
  (await requestAsUser<DoctorNumbers>("/analytics/operator")).data;

/* For admins only. The API checks the role on every request. */

export const getAdminOverview = async () =>
  (await requestAsUser<AdminOverview>("/admin/overview")).data;

/** Doctors who wait for approval, newest first */
export const getApplications = async () =>
  (await requestAsUser<DoctorApplication[]>("/admin/applications")).data;

/** Every approved doctor by name, suspended ones too */
export const getManagedDoctors = async () =>
  (await requestAsUser<ManagedDoctor[]>("/admin/doctors")).data;

/** One page of an admin table, newest first. The API searches in the whole list. */
async function getAdminTable<T, M = unknown>(
  name: string,
  filter: { search: string; page: number; role?: string; status?: string },
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filter)) if (value) params.set(key, String(value));
  const { data, meta } = await requestAsUser<T[]>(`/admin/${name}?${params}`);
  return { rows: data, ...(meta as PageMeta & M) };
}

export const getUsers = (filter: { role?: string; search: string; page: number }) =>
  getAdminTable<ManagedUser>("users", filter);

export const getAllAppointments = (filter: { status?: string; search: string; page: number }) =>
  getAdminTable<AdminAppointment>("appointments", filter);

/** `received` adds up every paid row that matches, on all pages */
export const getAllPayments = (filter: { status?: string; search: string; page: number }) =>
  getAdminTable<AdminPayment, { received: number }>("payments", filter);
