// Temporary data for the doctor dashboard. All patients here are fictional.
// Future: GET /api/slots/me, GET /api/appointments/doctor and GET /api/analytics/operator

import { fromToday } from "@/data/from-today";
import { allDoctors } from "@/data/sample-data";
import type { DoctorSlot, DoctorSummary, MonthlyStat, PatientVisit } from "@/types";

/** The doctor whose dashboard this is. Later this comes from the signed-in session. */
export const currentDoctor: DoctorSummary = allDoctors[0];

export function getMyVisits(): PatientVisit[] {
  return [
    {
      _id: "CS-1039",
      patient: { name: "Kamal Hossain", age: 58, gender: "Male", phone: "+880 1811-000101" },
      startsAt: fromToday(0, "10:00"),
      mode: "in-person",
      status: "completed",
      attendance: "arrived",
      reason: "Blood pressure follow-up",
      symptoms: "Feeling well. Home readings around 135/85.",
      history: [],
      prescription: {
        medicines: [
          { name: "Amlodipine 5 mg", dosage: "1 tablet every morning", duration: "30 days" },
        ],
        advice: "Keep a daily blood pressure record. Less salt, and a 30-minute walk every day.",
      },
    },
    {
      _id: "CS-1042",
      patient: {
        name: "Shahana Begum",
        age: 63,
        gender: "Female",
        phone: "+880 1911-000102",
        healthNotes: "Type 2 diabetes for 10 years.",
      },
      startsAt: fromToday(0, "16:00"),
      mode: "in-person",
      status: "in-progress",
      attendance: "arrived",
      reason: "Breathless when climbing stairs",
      symptoms: "Gets tired after one floor for the last 3 weeks. Ankles are swollen in the evening.",
      history: [
        {
          date: fromToday(-64, "11:00"),
          doctorName: "Dr. Mahmudul Hasan",
          summary: "Diabetes check. Referred to cardiology for tiredness.",
        },
      ],
    },
    {
      _id: "CS-1044",
      patient: { name: "Rafiq Uddin", age: 47, gender: "Male", phone: "+880 1711-000103" },
      startsAt: fromToday(0, "16:30"),
      mode: "online",
      status: "confirmed",
      attendance: "waiting",
      reason: "Fast heartbeat at night",
      symptoms: "Heart races for a few minutes, 2 or 3 nights a week. Drinks 5 cups of tea a day.",
      history: [],
    },
    {
      _id: "CS-1045",
      patient: { name: "Nadia Sultana", age: 35, gender: "Female", phone: "+880 1611-000104" },
      startsAt: fromToday(0, "17:00"),
      mode: "in-person",
      status: "confirmed",
      attendance: "waiting",
      reason: "Second opinion on an ECG report",
      symptoms: "No symptoms. A routine office check-up showed an unusual ECG.",
      history: [
        {
          date: fromToday(-9, "15:00"),
          doctorName: "Dr. Fahmida Haque",
          summary: "Routine check-up. ECG advised to be reviewed by a cardiologist.",
        },
      ],
    },
    {
      _id: "CS-1049",
      patient: { name: "Abdul Karim", age: 70, gender: "Male", phone: "+880 1511-000105" },
      startsAt: fromToday(1, "17:00"),
      mode: "online",
      status: "confirmed",
      attendance: "waiting",
      reason: "Medicine review",
      symptoms: "Mild dizziness when standing up since the last change of medicine.",
      history: [
        {
          date: fromToday(-31, "17:00"),
          doctorName: "Dr. Farhana Rahman",
          summary: "Blood pressure medicine changed. Review in 4 weeks.",
        },
      ],
    },
    {
      // The same appointment the sample patient sees as "Pending" in their dashboard
      _id: "CS-1051",
      patient: {
        name: "Sadia Islam",
        age: 32,
        gender: "Female",
        phone: "+880 1712-345678",
        healthNotes: "Allergic to penicillin. I prefer evening appointments.",
      },
      startsAt: fromToday(4, "17:00"),
      mode: "in-person",
      status: "pending",
      attendance: "waiting",
      reason: "Blood pressure check",
      symptoms: "Two high readings at a pharmacy last week.",
      history: [],
    },
  ];
}

/** 30 minutes after an ISO date-time that ends in ":00+06:00". */
function halfHourLater(iso: string) {
  const [hours, minutes] = iso.slice(11, 16).split(":").map(Number);
  const total = hours * 60 + minutes + 30;
  const time = [Math.floor(total / 60), total % 60].map((n) => String(n).padStart(2, "0"));
  return `${iso.slice(0, 11)}${time.join(":")}:00+06:00`;
}

export function getMySlots(): DoctorSlot[] {
  const booked = getMyVisits().map((visit) => ({ startsAt: visit.startsAt, mode: visit.mode, isBooked: true }));
  const open = (
    [
      [1, "16:00", "in-person"],
      [1, "16:30", "in-person"],
      [2, "10:00", "online"],
      [2, "10:30", "online"],
      [4, "17:30", "in-person"],
      [6, "11:00", "in-person"],
      [6, "11:30", "online"],
    ] as const
  ).map(([day, time, mode]) => ({ startsAt: fromToday(day, time), mode, isBooked: false }));

  return [...booked, ...open]
    .map((slot, index) => ({
      _id: `slot-${index + 1}`,
      ...slot,
      endsAt: halfHourLater(slot.startsAt),
      fee: currentDoctor.consultationFee,
    }))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

/** The last six months, oldest first. The last one is the current month, so it isn't finished. */
export function getMonthlyStats(): MonthlyStat[] {
  const [year, month] = fromToday(0, "12:00").split("-").map(Number);
  return [38, 44, 41, 52, 57, 33].map((appointments, index) => ({
    month: new Date(Date.UTC(year, month - 1 - (5 - index), 1)).toLocaleDateString("en-US", {
      month: "short",
      timeZone: "UTC",
    }),
    appointments,
    revenue: appointments * currentDoctor.consultationFee,
  }));
}

/** How many reviews gave each number of stars. Adds up to the rating on the public profile. */
export const ratingCounts = [
  { stars: 5, count: 289 },
  { stars: 4, count: 17 },
  { stars: 3, count: 4 },
  { stars: 2, count: 1 },
  { stars: 1, count: 1 },
];
