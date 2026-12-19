// Text for the booking guide. The home page shows the short version of the patient steps;
// the How It Works page shows everything.

import {
  CalendarCheck,
  CalendarPlus,
  ClipboardList,
  CreditCard,
  FileCheck2,
  type LucideIcon,
  Search,
  UserPlus,
  Video,
} from "lucide-react";

export type PatientStep = {
  icon: LucideIcon;
  title: string;
  description: string;
  tag: string;
  details: string[];
};

export const patientSteps: PatientStep[] = [
  {
    icon: Search,
    title: "Find the right specialist",
    description:
      "Search by department, city, fee or rating, or describe your symptoms to the AI assistant for a suggestion.",
    tag: "AI-guided search",
    details: [
      "Browse doctors and fees without an account",
      "Check qualifications, experience and patient reviews",
      "Look for the verified badge next to the name",
    ],
  },
  {
    icon: CalendarCheck,
    title: "Pick a guaranteed slot",
    description:
      "See real-time availability and lock a time that suits you. Each slot can only be booked by one patient.",
    tag: "No double booking",
    details: [
      "Choose in-person or online, if the doctor offers both",
      "Booked times are crossed out, so you only pick open ones",
      "All times are shown in Bangladesh time",
    ],
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    description:
      "Pay the consultation fee with bKash, Nagad, cards or net banking through SSLCommerz. Your booking is confirmed instantly.",
    tag: "SSLCommerz secured",
    details: [
      "You see the full fee before you pay",
      "Payment details are entered on SSLCommerz, not on CareSync",
      "Download your receipt from your dashboard",
    ],
  },
  {
    icon: Video,
    title: "Consult and follow up",
    description:
      "Visit the clinic or join an online consultation, then find your prescription and visit history in your dashboard.",
    tag: "In-person or online",
    details: [
      "Online visits open from your dashboard",
      "Your doctor adds the prescription and notes after the visit",
      "Leave a review once the appointment is completed",
    ],
  },
];

export const doctorSteps: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: UserPlus,
    title: "Create a doctor account",
    description: "Register as a doctor and add your specialty, clinic and experience.",
  },
  {
    icon: FileCheck2,
    title: "Get verified",
    description: "Submit your medical license. An admin reviews it before your profile goes live.",
  },
  {
    icon: CalendarPlus,
    title: "Publish your slots",
    description: "Set the date, time, fee and consultation type. Overlapping slots are blocked.",
  },
  {
    icon: ClipboardList,
    title: "See your patients",
    description: "Work through your daily queue, write prescriptions and track your earnings.",
  },
];

/** Every status a patient can see on an appointment. */
export const appointmentStatuses = [
  {
    label: "Pending",
    className: "bg-warning/20 text-warning-foreground",
    meaning: "You chose a slot, but the payment isn't finished. You can still cancel.",
  },
  {
    label: "Confirmed",
    className: "bg-secondary text-secondary-foreground",
    meaning: "Your payment is verified and the slot is yours.",
  },
  {
    label: "Completed",
    className: "bg-success/15 text-success-foreground",
    meaning: "The consultation is over. Your prescription and notes are in your dashboard.",
  },
  {
    label: "Cancelled",
    className: "bg-destructive/10 text-destructive",
    meaning: "The appointment won't take place, and the slot is open to other patients again.",
  },
];

export const faqs: { question: string; answer: string }[] = [
  {
    question: "Do I need an account to use CareSync?",
    answer:
      "You can search doctors, compare fees and see open slots without one. You need a free patient account to book, pay and keep your prescriptions.",
  },
  {
    question: "How are doctors verified?",
    answer:
      "Doctors submit their medical license when they apply. An admin checks it and then adds the verified badge you see next to the doctor's name.",
  },
  {
    question: "Can someone else take the slot I booked?",
    answer:
      "No. Once your booking is confirmed, that time is closed for everyone else. If another patient confirms it first, you'll be asked to pick a different time.",
  },
  {
    question: "What happens if my payment fails?",
    answer:
      "The appointment isn't confirmed. You can try the payment again, or choose another slot if that time has been taken.",
  },
  {
    question: "Can I cancel an appointment?",
    answer:
      "You can cancel a pending appointment yourself from My Appointments. If you have already paid, contact support and we'll help you with the next step.",
  },
  {
    question: "Can the AI Health Assistant diagnose me?",
    answer:
      "No. It suggests which department may suit your symptoms and gives general guidance. Only a doctor can diagnose or treat you. In an emergency, call 999 or go to the nearest hospital.",
  },
  {
    question: "Where do I find my prescription and receipt?",
    answer:
      "Both are in your patient dashboard. The prescription appears after the doctor completes the visit, and receipts are listed in your payment history.",
  },
];
