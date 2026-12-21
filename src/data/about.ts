// Text and sample people for the About page.

import {
  BadgeCheck,
  Bot,
  CalendarCheck,
  LockKeyhole,
  type LucideIcon,
  ReceiptText,
  Siren,
} from "lucide-react";
import { allDoctors, departments } from "@/data/sample-data";

/** The problems CareSync was built to solve, each with our answer. */
export const problems: { problem: string; answer: string }[] = [
  {
    problem: "It's hard to tell who is qualified",
    answer: "Profiles show qualifications, experience and patient reviews in one place.",
  },
  {
    problem: "Serial numbers and long waits",
    answer: "You book an exact time, and that time belongs to one patient only.",
  },
  {
    problem: "Fees you only learn at the desk",
    answer: "Every fee is on the doctor's profile before you book.",
  },
  {
    problem: "Not knowing which doctor to see",
    answer: "The AI Health Assistant suggests a department based on your symptoms.",
  },
];

/** The rules every doctor, clinic and feature on CareSync follows. */
export const clinicalStandards: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: BadgeCheck,
    title: "Licenses are checked first",
    description: "An admin reviews each doctor's medical license before the profile goes live.",
  },
  {
    icon: CalendarCheck,
    title: "One patient per slot",
    description: "A confirmed time can't be booked twice, so doctors aren't rushed between patients.",
  },
  {
    icon: Bot,
    title: "AI guides, doctors diagnose",
    description: "The assistant only suggests a department. Diagnosis and treatment stay with doctors.",
  },
  {
    icon: LockKeyhole,
    title: "Health records stay private",
    description: "Your history is visible to you and to the doctors you book with.",
  },
  {
    icon: ReceiptText,
    title: "Clear fees and receipts",
    description: "You see the price before paying and get a receipt for every payment.",
  },
  {
    icon: Siren,
    title: "Emergencies come first",
    description: "CareSync is not an emergency service. We always point urgent cases to 999.",
  },
];

// What each adviser reviews, by department.
const advisoryFocus: Record<string, string> = {
  cardiology: "Heart care and urgent warning signs",
  neurology: "Stroke and nerve care guidance",
  pediatrics: "Children's health and safety",
  dermatology: "Skin care and safe online visits",
  orthopedics: "Bone, joint and recovery care",
  "general-medicine": "First visits and referrals",
};

// Sample data: the most experienced verified doctor from each department.
// Future: GET /api/doctors?advisory=true
export const advisoryTeam = departments.flatMap((department) => {
  const [doctor] = allDoctors
    .filter((d) => d.department.slug === department.slug && d.isVerifiedBadge)
    .sort((a, b) => b.experienceYears - a.experienceYears);
  return doctor ? [{ doctor, focus: advisoryFocus[department.slug] ?? department.name }] : [];
});
