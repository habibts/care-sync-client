// Shared types. These mirror the shapes the Express API returns.

export type Role = "patient" | "operator" | "admin";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
}

/** What a person can change on the My Profile page. Empty when they haven't filled it in. */
export interface AccountDetails {
  name: string;
  phone: string;
  dateOfBirth: string; // "YYYY-MM-DD"
  gender: string;
  city: string;
  bio: string;
}

export type UserProfile = SessionUser & AccountDetails;

export interface Department {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string; // Lucide icon name, e.g. "HeartPulse"
  commonConditions: string[];
  doctorCount: number;
  lowestFee: number | null; // in BDT, null while it has no doctors
  cities: string[];
}

/** What an admin fills in for a department */
export type DepartmentValues = Pick<Department, "name" | "description" | "commonConditions">;

export type ConsultationMode = "in-person" | "online";

export interface DoctorSummary {
  _id: string;
  name: string;
  image: string;
  specialization: string;
  department: { name: string; slug: string };
  clinic: { name: string };
  city: string;
  qualifications: string[];
  experienceYears: number;
  consultationFee: number; // in BDT
  avgRating: number;
  reviewCount: number;
  isVerifiedBadge: boolean;
  modes: ConsultationMode[];
  nextAvailable: string | null; // ISO date-time of the next open slot, null when there is none
}

/** A review on the homepage */
export interface FeaturedReview {
  _id: string;
  patientName: string; // "Sadia I."
  rating: number;
  comment: string;
  doctorId: string;
  doctorName: string;
  department: string;
}

/** The whole platform in numbers, for visitors */
export interface PublicNumbers {
  consultations: number; // completed ones
  verifiedDoctors: number;
  clinics: number;
  satisfaction: number | null; // the share of 4 and 5 star reviews, null without reviews
}

/** Everything shown on a doctor's profile page (summary fields + details). */
export interface DoctorProfile extends DoctorSummary {
  bio: string;
  languages: string[];
  expertise: string[];
}

/** What a button or form gets back from the server */
export type ActionResult<T = unknown> = { ok: true; data: T } | { ok: false; message: string };

/** The logged-in doctor's own profile */
export interface MyDoctorProfile extends DoctorProfile {
  status: "pending" | "active" | "rejected" | "suspended";
  licenseNumber?: string;
  rejectReason?: string;
}

export interface DoctorReview {
  _id: string;
  patientName: string; // "Sadia I."
  rating: number;
  comment: string;
  date: string; // ISO date-time
  mode: ConsultationMode;
}

export interface Clinic {
  _id: string;
  name: string;
  city: string;
  departments: string[];
  doctorCount: number;
  modes: ConsultationMode[];
}

export interface AssistantReply {
  text: string;
  isEmergency: boolean;
  /** When to stop waiting and get urgent help. */
  watchFor?: string;
  department?: Pick<Department, "name" | "slug" | "icon">;
  doctors?: DoctorSummary[];
}

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "in-progress"
  | "completed"
  | "cancelled";

export type PaymentStatus = "paid" | "unpaid";

export interface Prescription {
  medicines: { name: string; dosage: string; duration: string }[];
  advice: string;
}

/** A private file. Only the doctor and the patient can open its address. */
export interface Attachment {
  name: string;
  url: string;
}

export interface Appointment {
  _id: string;
  doctor: DoctorSummary;
  startsAt: string; // ISO date-time
  mode: ConsultationMode;
  fee: number; // in BDT, as it was when they booked
  status: AppointmentStatus;
  reason: string;
  payBefore?: string; // ISO date-time; an unpaid visit is cancelled after this
  videoLink?: string; // for online visits, once the doctor has added it
  prescription?: Prescription;
  attachment?: Attachment;
  isReviewed?: boolean;
  /** What the patient wrote. Only sent with a single appointment. */
  review?: { rating: number; comment: string; createdAt: string } | null;
}

export interface Payment {
  _id: string;
  appointment: Omit<Appointment, "fee"> & {
    doctor: DoctorSummary & { licenseNumber?: string }; // the number is only sent for receipts
  };
  amount: number; // in BDT
  status: PaymentStatus;
  createdAt: string; // ISO date-time
  method?: string; // empty until paid
  transactionId?: string; // empty until paid
  paidAt?: string; // ISO date-time
}

/** A time a doctor has opened for booking. */
export interface DoctorSlot {
  _id: string;
  startsAt: string; // ISO date-time
  endsAt: string; // ISO date-time
  fee: number; // in BDT
  mode: ConsultationMode;
  isBooked: boolean;
}

export type Attendance = "waiting" | "arrived" | "no-show";

/** One appointment as the doctor sees it, with the patient's background. */
export interface PatientVisit {
  _id: string; // the appointment ID
  /** Everything but the name is empty until the visit is paid, or if the patient left it out */
  patient: {
    name: string;
    age?: number | null;
    gender?: string | null;
    phone?: string | null;
    healthNotes?: string | null;
  };
  startsAt: string; // ISO date-time
  mode: ConsultationMode;
  status: AppointmentStatus;
  attendance: Attendance;
  reason: string;
  symptoms: string;
  videoLink?: string;
  history: { date: string; doctorName: string; summary: string }[];
  prescription?: Prescription;
  attachment?: Attachment;
}

export interface MonthlyStat {
  month: string; // "Dec"
  appointments: number;
  revenue: number; // in BDT
}

/** The numbers on the doctor's dashboard. Only paid visits count. */
export interface DoctorNumbers {
  totalRevenue: number; // in BDT
  totalAppointments: number;
  months: MonthlyStat[]; // the last six, oldest first
  /** Reviews written on CareSync */
  ratings: { average: number | null; count: number; stars: { stars: number; count: number }[] };
  /** What the public profile shows, which can include earlier reviews */
  profile: { avgRating: number; reviewCount: number };
}

/** A doctor who has signed up and is waiting for an admin to check their license. */
export interface DoctorApplication {
  _id: string;
  name: string;
  email: string | null;
  phone: string | null;
  specialization: string;
  department: string;
  qualifications: string[];
  experienceYears: number;
  clinicName: string;
  city: string;
  licenseNumber: string | null;
  license: (Attachment & { type: string }) | null; // e.g. "application/pdf"
  submittedAt: string; // ISO date-time
}

/** A listed doctor, as the admin sees them. */
export interface ManagedDoctor {
  _id: string;
  name: string;
  image?: string;
  specialization: string;
  clinicName: string;
  city: string;
  isVerifiedBadge: boolean;
  status: "active" | "suspended";
}

export interface ManagedUser extends SessionUser {
  joinedAt: string; // ISO date-time
}

/** The whole platform in numbers */
export interface AdminOverview {
  totalRevenue: number; // in BDT
  totalUsers: number;
  activeAppointments: number; // pending, confirmed or in progress
  waitingDoctors: number;
  months: MonthlyStat[]; // the last six, oldest first
  /** Appointments per department in the same months, the busiest first */
  topSpecialties: { label: string; count: number }[];
}

export interface AdminAppointment {
  _id: string;
  patientName: string;
  doctorName: string;
  startsAt: string; // ISO date-time
  mode: ConsultationMode;
  status: AppointmentStatus;
}

export interface AdminPayment {
  _id: string;
  appointmentId: string;
  patientName: string;
  doctorName: string;
  amount: number; // in BDT
  status: PaymentStatus;
  createdAt: string; // ISO date-time
  method?: string; // empty until paid
  transactionId?: string; // empty until paid
}
