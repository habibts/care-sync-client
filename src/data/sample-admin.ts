// Temporary data for the admin dashboard. All people and amounts here are fictional.
// Future: GET /api/admin/applications, /api/admin/doctors, /api/admin/users,
// /api/admin/appointments, /api/admin/payments and /api/analytics/admin

import { fromToday } from "@/data/from-today";
import { allDoctors } from "@/data/sample-data";
import { currentDoctor, getMonthlyStats, getMyVisits } from "@/data/sample-doctor-dashboard";
import { getMyAppointments, getMyPayments } from "@/data/sample-patient";
import { sampleAdminUser, sampleDoctorUser, sampleProfile } from "@/data/sample-user";
import type {
  AdminAppointment,
  AdminPayment,
  DoctorApplication,
  ManagedDoctor,
  ManagedUser,
  MonthlyStat,
} from "@/types";

export function getApplications(): DoctorApplication[] {
  return [
    {
      _id: "app-3",
      name: "Dr. Samira Akter",
      email: "samira.akter@example.com",
      phone: "+880 1711-000201",
      specialization: "Pediatric Cardiologist",
      department: "Cardiology",
      qualifications: ["MBBS", "DCH", "MD (Cardiology)"],
      experienceYears: 9,
      clinicName: "Uttara Children's Clinic",
      city: "Dhaka",
      licenseNumber: "SAMPLE-A-1003",
      licenseUrl: "/samples/license.svg",
      submittedAt: fromToday(-1, "18:20"),
    },
    {
      _id: "app-2",
      name: "Dr. Anwar Parvez",
      email: "anwar.parvez@example.com",
      phone: "+880 1811-000202",
      specialization: "Orthopedic Surgeon",
      department: "Orthopedics",
      qualifications: ["MBBS", "MS (Orthopedics)"],
      experienceYears: 12,
      clinicName: "Chattogram Bone & Joint Centre",
      city: "Chattogram",
      licenseNumber: "SAMPLE-A-1002",
      licenseUrl: "/samples/license.svg",
      submittedAt: fromToday(-1, "16:45"),
    },
    {
      _id: "app-1",
      name: "Dr. Laila Khatun",
      email: "laila.khatun@example.com",
      phone: "+880 1911-000203",
      specialization: "Dermatologist",
      department: "Dermatology",
      qualifications: ["MBBS", "DDV"],
      experienceYears: 5,
      clinicName: "Sylhet Skin Care",
      city: "Sylhet",
      licenseNumber: "SAMPLE-A-1001",
      licenseUrl: "/samples/license.svg",
      submittedAt: fromToday(-3, "11:10"),
    },
  ];
}

export function getManagedDoctors(): ManagedDoctor[] {
  return [
    ...allDoctors.map(
      (doctor): ManagedDoctor => ({
        _id: doctor._id,
        name: doctor.name,
        image: doctor.image,
        specialization: doctor.specialization,
        clinicName: doctor.clinic.name,
        city: doctor.city,
        isVerifiedBadge: doctor.isVerifiedBadge,
        status: "active",
      }),
    ),
    {
      _id: "doc-90",
      name: "Dr. Selim Reza",
      specialization: "General Physician",
      clinicName: "Mirpur Family Clinic",
      city: "Dhaka",
      isVerifiedBadge: false,
      status: "suspended",
    },
  ];
}

const emailFor = (name: string) =>
  `${name.replace(/^Dr\. /, "").toLowerCase().replace(/ /g, ".")}@example.com`;

/** The newest accounts first. */
export function getUsers(): ManagedUser[] {
  const patients = getMyVisits()
    .filter((visit) => visit.patient.name !== sampleProfile.name)
    .map(
      (visit, index): ManagedUser => ({
        id: `user-${20 + index}`,
        name: visit.patient.name,
        email: emailFor(visit.patient.name),
        role: "patient",
        joinedAt: fromToday(-5 - index * 6, "12:00"),
      }),
    );
  const applicants = getApplications().map(
    (application): ManagedUser => ({
      id: `user-${application._id}`,
      name: application.name,
      email: application.email,
      role: "operator",
      joinedAt: application.submittedAt,
    }),
  );
  const { id, name, email, image, role } = sampleProfile;

  return [
    ...applicants,
    ...patients,
    { id, name, email, image, role, joinedAt: fromToday(-41, "12:00") },
    { ...sampleDoctorUser, joinedAt: fromToday(-210, "12:00") },
    { ...sampleAdminUser, joinedAt: fromToday(-240, "12:00") },
  ].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt));
}

/** Newest bookings first. Built from the patient and doctor dashboards, so all three agree. */
export function getAllAppointments(): AdminAppointment[] {
  const sadias = getMyAppointments().map(
    (a): AdminAppointment => ({
      _id: a._id,
      patientName: sampleProfile.name,
      doctorName: a.doctor.name,
      startsAt: a.startsAt,
      mode: a.mode,
      status: a.status,
    }),
  );
  const farhanas = getMyVisits().map(
    (visit): AdminAppointment => ({
      _id: visit._id,
      patientName: visit.patient.name,
      doctorName: currentDoctor.name,
      startsAt: visit.startsAt,
      mode: visit.mode,
      status: visit.status,
    }),
  );
  // Sadia's visit to Dr. Farhana is in both lists, so keep only one of it
  const all = new Map([...sadias, ...farhanas].map((a) => [a._id, a]));
  return [...all.values()].sort((a, b) => b._id.localeCompare(a._id));
}

/** Newest first. */
export function getAllPayments(): AdminPayment[] {
  const sadias = getMyPayments().map(
    (p): AdminPayment => ({
      _id: p._id,
      appointmentId: p.appointment._id,
      patientName: sampleProfile.name,
      doctorName: p.appointment.doctor.name,
      amount: p.amount,
      status: p.status,
      createdAt: p.createdAt,
      method: p.method,
      transactionId: p.transactionId,
    }),
  );
  const methods = ["Visa card", "Mastercard card", "Visa card", "Amex card", "Visa card"];
  const others = getMyVisits()
    .filter((visit) => visit.status !== "pending")
    .map(
      (visit, index): AdminPayment => ({
        _id: visit._id.replace("CS", "PAY"),
        appointmentId: visit._id,
        patientName: visit.patient.name,
        doctorName: currentDoctor.name,
        amount: currentDoctor.consultationFee,
        status: "paid",
        createdAt: fromToday(-7 + index, "14:30"),
        method: methods[index],
        transactionId: visit._id.replace("CS", "SAMPLE-TXN"),
      }),
    );
  return [...sadias, ...others].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Totals for the whole platform, since it opened. */
export const platformTotals = {
  revenue: 11_460_000,
  users: 8_420,
  activeAppointments: 214, // pending, confirmed or in progress
};

export function getPlatformMonths(): MonthlyStat[] {
  const appointments = [498, 552, 531, 640, 702, 408];
  const revenue = [523_400, 581_200, 556_900, 674_300, 741_800, 429_700];
  return getMonthlyStats().map(({ month }, index) => ({
    month,
    appointments: appointments[index],
    revenue: revenue[index],
  }));
}

/** Appointments per department over the same six months. Adds up to the monthly numbers. */
export const topSpecialties = [
  { label: "General Medicine", count: 812 },
  { label: "Cardiology", count: 741 },
  { label: "Pediatrics", count: 603 },
  { label: "Dermatology", count: 548 },
  { label: "Neurology", count: 352 },
  { label: "Orthopedics", count: 275 },
];
