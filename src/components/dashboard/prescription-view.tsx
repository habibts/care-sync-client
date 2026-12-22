import type { Prescription } from "@/types";

/** A finished prescription and the doctor's notes, as both the patient and the doctor see it. */
export function PrescriptionView({ prescription }: { prescription: Prescription }) {
  return (
    <>
      {prescription.medicines.length > 0 && (
        <ul className="divide-y border-y">
          {prescription.medicines.map((medicine, index) => (
            <li
              key={index}
              className="grid gap-1 py-3 sm:grid-cols-[1.2fr_1.5fr_auto] sm:gap-4"
            >
              <span className="font-semibold">{medicine.name}</span>
              <span>{medicine.dosage}</span>
              <span className="text-muted-foreground">{medicine.duration}</span>
            </li>
          ))}
        </ul>
      )}
      <h3 className="mt-6 text-lg">Doctor&apos;s notes</h3>
      <p className="mt-1 whitespace-pre-line">
        {prescription.advice}
      </p>
    </>
  );
}
