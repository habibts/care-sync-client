// Temporary data for the patient dashboard. Everything here is fictional.
// Future: GET /api/appointments/me and GET /api/payments/me
// Dates are counted from today, so "upcoming" appointments always stay in the future.

import { allDoctors } from "@/data/sample-data";
import type { Appointment, Payment } from "@/types";

/** An ISO date-time `days` from today at `time`, Bangladesh time. */
function fromToday(days: number, time: string) {
  const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toLocaleDateString("en-CA", {
    timeZone: "Asia/Dhaka",
  });
  return `${date}T${time}:00+06:00`;
}

function doctor(id: string) {
  const found = allDoctors.find((d) => d._id === id);
  if (!found) throw new Error(`Sample doctor ${id} doesn't exist`);
  return found;
}

/** The patient's appointments: upcoming ones first (soonest on top), then past ones (newest on top). */
export function getMyAppointments(): Appointment[] {
  return [
    {
      _id: "CS-1048",
      doctor: doctor("doc-5"),
      startsAt: fromToday(1, "18:00"),
      mode: "online",
      status: "confirmed",
      reason: "Itchy rash on my forearm",
    },
    {
      _id: "CS-1051",
      doctor: doctor("doc-1"),
      startsAt: fromToday(4, "17:00"),
      mode: "in-person",
      status: "pending",
      reason: "Blood pressure check",
    },
    {
      _id: "CS-1047",
      doctor: doctor("doc-2"),
      startsAt: fromToday(9, "19:00"),
      mode: "in-person",
      status: "confirmed",
      reason: "Headaches a few times a week",
    },
    {
      _id: "CS-1033",
      doctor: doctor("doc-12"),
      startsAt: fromToday(-12, "16:00"),
      mode: "online",
      status: "completed",
      reason: "Fever and sore throat",
      prescription: {
        medicines: [
          { name: "Paracetamol 500 mg", dosage: "1 tablet every 6 hours if needed", duration: "3 days" },
          { name: "Warm salt water gargle", dosage: "3 times a day", duration: "5 days" },
        ],
        advice: "Rest and drink plenty of water. Come back if the fever lasts more than 3 days.",
      },
    },
    {
      _id: "CS-1029",
      doctor: doctor("doc-11"),
      startsAt: fromToday(-20, "11:00"),
      mode: "in-person",
      status: "cancelled",
      reason: "Shoulder pain",
    },
    {
      _id: "CS-1018",
      doctor: doctor("doc-5"),
      startsAt: fromToday(-35, "18:00"),
      mode: "in-person",
      status: "completed",
      reason: "Dry, itchy skin",
      prescription: {
        medicines: [
          { name: "Cetirizine 10 mg", dosage: "1 tablet at night", duration: "7 days" },
          { name: "Moisturising cream", dosage: "After every wash", duration: "4 weeks" },
        ],
        advice: "Use mild soap and avoid hot showers. Book a follow-up if it isn't better in 2 weeks.",
      },
    },
  ];
}

export function getMyPayments(): Payment[] {
  const appointments = getMyAppointments();
  const payment = (
    appointmentId: string,
    createdAt: string,
    method?: string,
  ): Payment => {
    const appointment = appointments.find((a) => a._id === appointmentId);
    if (!appointment) throw new Error(`Sample appointment ${appointmentId} doesn't exist`);
    return {
      _id: appointmentId.replace("CS", "PAY"),
      appointment,
      amount: appointment.doctor.consultationFee,
      status: method ? "paid" : "unpaid",
      createdAt,
      method,
      transactionId: method && appointmentId.replace("CS", "SAMPLE-TXN"),
    };
  };

  return [
    payment("CS-1051", fromToday(0, "09:15")),
    payment("CS-1048", fromToday(-1, "20:40"), "bKash"),
    payment("CS-1047", fromToday(-2, "13:05"), "Visa card"),
    payment("CS-1033", fromToday(-14, "10:22"), "Nagad"),
    payment("CS-1018", fromToday(-38, "21:10"), "bKash"),
  ];
}

/** Placeholder registration number for receipts. Real ones come from the doctor's license. */
export const getRegistrationNumber = (doctorId: string) =>
  `SAMPLE-${doctorId.replace(/\D/g, "").padStart(5, "0")}`;
