// Temporary data for the payment pages and the admin dashboard. Everything here is fictional.
// Future: GET /api/payments/me
// Dates are counted from today, so "upcoming" appointments always stay in the future.

import { fromToday } from "@/data/from-today";
import { allDoctors } from "@/data/sample-data";
import type { Appointment, Payment } from "@/types";

function doctor(id: string) {
  const found = allDoctors.find((d) => d._id === id);
  if (!found) throw new Error(`Sample doctor ${id} doesn't exist`);
  return found;
}

/** The patient's appointments: upcoming ones first (soonest on top), then past ones (newest on top). */
export function getMyAppointments(): Appointment[] {
  const appointments: Omit<Appointment, "fee">[] = [
    {
      _id: "CS-1048",
      doctor: doctor("65d000000000000000000005"),
      startsAt: fromToday(1, "18:00"),
      mode: "online",
      status: "confirmed",
      reason: "Itchy rash on my forearm",
    },
    {
      _id: "CS-1051",
      doctor: doctor("65d000000000000000000001"),
      startsAt: fromToday(4, "17:00"),
      mode: "in-person",
      status: "pending",
      reason: "Blood pressure check",
    },
    {
      _id: "CS-1047",
      doctor: doctor("65d000000000000000000002"),
      startsAt: fromToday(9, "19:00"),
      mode: "in-person",
      status: "confirmed",
      reason: "Headaches a few times a week",
    },
    {
      _id: "CS-1033",
      doctor: doctor("65d000000000000000000012"),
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
      doctor: doctor("65d000000000000000000011"),
      startsAt: fromToday(-20, "11:00"),
      mode: "in-person",
      status: "cancelled",
      reason: "Shoulder pain",
    },
    {
      _id: "CS-1018",
      doctor: doctor("65d000000000000000000005"),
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
  return appointments.map((a) => ({ ...a, fee: a.doctor.consultationFee }));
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
    payment("CS-1051", fromToday(-1, "21:15")),
    payment("CS-1048", fromToday(-1, "20:40"), "bKash"),
    payment("CS-1047", fromToday(-2, "13:05"), "Visa card"),
    payment("CS-1033", fromToday(-14, "10:22"), "Nagad"),
    payment("CS-1018", fromToday(-38, "21:10"), "bKash"),
  ];
}

/** Placeholder registration number for receipts. Real ones come from the doctor's license. */
export const getRegistrationNumber = (doctorId: string) =>
  `SAMPLE-${doctorId.replace(/\D/g, "").padStart(5, "0")}`;
