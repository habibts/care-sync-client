// Temporary sample data for the doctor profile page.
// Later these come from the Express API:
//   GET /api/doctors/:id          -> getDoctorProfile
//   GET /api/doctors/:id/slots    -> getSlotDays (only open/booked times, no patient details)
//   GET /api/doctors/:id/reviews  -> getDoctorReviews
// Everything here is fictional and generated the same way on every request,
// so the server and the browser always show identical data.

import { allDoctors, departments, testimonials } from "@/data/sample-data";
import type { DoctorProfile, DoctorReview, DoctorSummary, SlotDay, TimeSlot } from "@/types";

/** Full names for the short qualification codes doctors list. */
const qualificationNames: Record<string, string> = {
  MBBS: "Bachelor of Medicine, Bachelor of Surgery",
  FCPS: "Fellow of the College of Physicians and Surgeons",
  MD: "Doctor of Medicine",
  MS: "Master of Surgery",
  FACC: "Fellow of the American College of Cardiology",
  DCH: "Diploma in Child Health",
  DDV: "Diploma in Dermatology and Venereology",
  CCD: "Certificate Course on Diabetology",
  FCGP: "Fellow of the College of General Practitioners",
};

function expandQualification(short: string) {
  // "MD (Cardiology)" -> code "MD", subject "Cardiology"
  const [, code, subject] = short.match(/^(\w+)(?:\s*\((.+)\))?$/) ?? [];
  const name = qualificationNames[code ?? ""];
  if (!name) return { short, full: short };
  return { short, full: subject ? `${name} (${subject})` : name };
}

export function getDoctorProfile(id: string): DoctorProfile | null {
  const doctor = allDoctors.find((d) => d._id === id);
  if (!doctor) return null;

  const department = departments.find((d) => d.slug === doctor.department.slug);
  const conditions = department?.commonConditions ?? [];
  const modesText =
    doctor.modes.length === 2
      ? "in person and online by video"
      : doctor.modes[0] === "online"
        ? "online by video"
        : "in person at the clinic";

  return {
    ...doctor,
    bio:
      `${doctor.name} is ${/^[aeiou]/i.test(doctor.specialization) ? "an" : "a"} ${doctor.specialization.toLowerCase()} with ${doctor.experienceYears} years of ` +
      `clinical experience, currently practising at ${doctor.clinic.name} in ${doctor.city}. ` +
      `Patients commonly book for ${conditions.slice(0, 2).join(" and ").toLowerCase() || "general check-ups"}, ` +
      `follow-up reviews and second opinions. Consultations are available ${modesText}.`,
    languages: ["Bangla", "English"],
    qualificationDetails: doctor.qualifications.map(expandQualification),
    expertise: [...conditions, ...(department ? [`${department.name} follow-up care`] : [])],
  };
}

/* ------------------------------------------------------------------ */
/* Time slots                                                          */
/* ------------------------------------------------------------------ */

const SLOT_TIMES = ["10:00", "10:30", "11:00", "11:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30"];
const DAYS_SHOWN = 5;

/** Small stable hash (FNV-1a + mixing) so the same slot is always "booked" or "open". */
function hash(text: string) {
  let value = 2166136261;
  for (const char of text) {
    value ^= char.charCodeAt(0);
    value = Math.imul(value, 16777619);
  }
  value ^= value >>> 13;
  value = Math.imul(value, 0x5bd1e995);
  value ^= value >>> 15;
  return value >>> 0;
}

function addDays(date: string, days: number) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

const dhaka = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { ...options, timeZone: "Asia/Dhaka" });
const weekdayFormat = dhaka({ weekday: "short" });
const dayFormat = dhaka({ day: "numeric" });
const monthFormat = dhaka({ month: "short" });
const timeFormat = dhaka({ hour: "numeric", minute: "2-digit" });

/**
 * Five days of slots starting from the doctor's next available day.
 * Times before the next available slot on the first day are left out,
 * and roughly a third of the rest are shown as already booked.
 */
export function getSlotDays(doctor: DoctorSummary): SlotDay[] {
  const firstDate = doctor.nextAvailable.slice(0, 10); // ISO strings are in +06:00 (Bangladesh)
  const firstOpen = Date.parse(doctor.nextAvailable);

  return Array.from({ length: DAYS_SHOWN }, (_, index) => {
    const date = addDays(firstDate, index);
    const starts = SLOT_TIMES.map((time) => `${date}T${time}:00+06:00`);
    if (index === 0 && !starts.includes(doctor.nextAvailable)) starts.push(doctor.nextAvailable);

    const slots: TimeSlot[] = starts
      .filter((start) => Date.parse(start) >= firstOpen)
      .sort((a, b) => Date.parse(a) - Date.parse(b))
      .map((start) => ({
        _id: `${doctor._id}-${start}`,
        start,
        label: timeFormat.format(new Date(start)),
        // The advertised next-available slot is always open
        isBooked: start !== doctor.nextAvailable && hash(`${doctor._id}${start}`) % 3 === 0,
      }));

    const noon = new Date(`${date}T12:00:00+06:00`);
    return {
      date,
      weekday: weekdayFormat.format(noon),
      day: dayFormat.format(noon),
      month: monthFormat.format(noon),
      slots,
    };
  });
}

/* ------------------------------------------------------------------ */
/* Reviews                                                             */
/* ------------------------------------------------------------------ */

const generalReviews: Omit<DoctorReview, "_id">[] = [
  {
    patientName: "Mehedi Hasan",
    rating: 5,
    comment: "Listened carefully, explained the reports in simple words and never rushed the visit.",
    date: "2026-12-10",
    mode: "in-person",
  },
  {
    patientName: "Sumaiya Rahman",
    rating: 5,
    comment: "The online consultation started on time and the prescription was in my dashboard right after.",
    date: "2026-12-02",
    mode: "online",
  },
  {
    patientName: "Anisur Rahman",
    rating: 4,
    comment: "Clear treatment plan and a helpful follow-up. The clinic was a little busy, but my slot was honored.",
    date: "2026-11-21",
    mode: "in-person",
  },
];

export function getDoctorReviews(doctor: DoctorSummary): DoctorReview[] {
  const featured: DoctorReview[] = testimonials
    .filter((t) => t.doctorName === doctor.name)
    .map((t) => ({
      _id: t._id,
      patientName: t.patientName,
      rating: t.rating,
      comment: t.comment,
      date: "2026-12-12",
      mode: doctor.modes.includes("online") ? "online" : "in-person",
    }));

  return [
    ...featured,
    ...generalReviews
      // Don't show an "online" review for a doctor who only sees patients in person
      .filter((review) => doctor.modes.includes(review.mode))
      .map((review, index) => ({ ...review, _id: `${doctor._id}-review-${index}` })),
  ];
}
