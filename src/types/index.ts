// Shared types. These mirror the shapes the Express API will return,
// so the UI can switch from sample data to real data without changes.

export type Role = "patient" | "operator" | "admin";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
}

/** Everything a person can see and edit on the My Profile page. */
export interface UserProfile extends SessionUser {
  phone: string;
  dateOfBirth: string; // "YYYY-MM-DD"
  gender: string;
  city: string;
  bio: string;
}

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

export interface Testimonial {
  _id: string;
  patientName: string;
  location: string;
  rating: number;
  comment: string;
  doctorName: string;
  department: string;
}

export interface TrustMetric {
  value: string;
  label: string;
}

/** Everything shown on a doctor's profile page (summary fields + details). */
export interface DoctorProfile extends DoctorSummary {
  bio: string;
  languages: string[];
  expertise: string[];
}

/** One bookable time. isBooked = already taken by another patient. */
export interface TimeSlot {
  _id: string;
  start: string; // ISO date-time
  label: string; // e.g. "4:30 PM" (Bangladesh time)
  isBooked: boolean;
}

/** All slots for one day, with labels already formatted. */
export interface SlotDay {
  date: string; // YYYY-MM-DD
  weekday: string; // "Fri"
  day: string; // "18"
  month: string; // "Dec"
  slots: TimeSlot[];
}

export interface DoctorReview {
  _id: string;
  patientName: string;
  rating: number;
  comment: string;
  date: string; // ISO date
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

export interface Appointment {
  _id: string;
  doctor: DoctorSummary;
  startsAt: string; // ISO date-time
  mode: ConsultationMode;
  status: AppointmentStatus;
  reason: string;
  prescription?: Prescription;
}

export interface Payment {
  _id: string;
  appointment: Appointment;
  amount: number; // in BDT
  status: PaymentStatus;
  createdAt: string; // ISO date-time
  method?: string; // empty until paid
  transactionId?: string; // empty until paid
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
  patient: { name: string; age: number; gender: string; phone: string; healthNotes?: string };
  startsAt: string; // ISO date-time
  mode: ConsultationMode;
  status: AppointmentStatus;
  attendance: Attendance;
  reason: string;
  symptoms: string;
  history: { date: string; doctorName: string; summary: string }[];
  prescription?: Prescription;
  attachment?: { name: string; url: string };
}

export interface MonthlyStat {
  month: string; // "Dec"
  appointments: number;
  revenue: number; // in BDT
}

/** A doctor who has signed up and is waiting for an admin to check their license. */
export interface DoctorApplication {
  _id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  department: string;
  qualifications: string[];
  experienceYears: number;
  clinicName: string;
  city: string;
  licenseNumber: string;
  licenseUrl: string;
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
