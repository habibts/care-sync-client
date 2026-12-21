// Temporary signed-in user for the UI phase. This person is fictional.
// Future: the Better Auth session plus GET /api/users/me

import type { SessionUser, UserProfile } from "@/types";

export const sampleProfile: UserProfile = {
  id: "user-1",
  name: "Sadia Islam",
  email: "sadia.islam@example.com",
  image: "https://randomuser.me/api/portraits/women/65.jpg",
  role: "patient",
  phone: "+880 1712-345678",
  dateOfBirth: "1994-06-12",
  gender: "female",
  city: "Dhaka",
  bio: "Allergic to penicillin. I prefer evening appointments.",
};

/** The doctor shown in the doctor dashboard. Same person as doctor "doc-1" in the listings. */
export const sampleDoctorUser: SessionUser = {
  id: "user-2",
  name: "Dr. Farhana Rahman",
  email: "farhana.rahman@example.com",
  image: "https://randomuser.me/api/portraits/women/44.jpg",
  role: "operator",
};

export const sampleAdminUser: SessionUser = {
  id: "user-3",
  name: "Nasrin Chowdhury",
  email: "nasrin.chowdhury@example.com",
  role: "admin",
};
