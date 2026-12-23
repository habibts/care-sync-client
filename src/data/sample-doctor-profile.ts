// Temporary sample reviews for the doctor profile page. Everything here is fictional.
// Future: GET /api/doctors/:id/reviews

import { testimonials } from "@/data/sample-data";
import type { DoctorReview, DoctorSummary } from "@/types";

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
