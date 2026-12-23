import Link from "next/link";
import { DoctorPhoto } from "@/components/shared/doctor-photo";
import { Rating } from "@/components/shared/rating";
import { formatFee } from "@/lib/format";
import type { AssistantReply, DoctorSummary } from "@/types";

/** The department the assistant suggests, with a few of its doctors. */
export function AssistantSuggestion({
  department,
  doctors,
}: {
  department: NonNullable<AssistantReply["department"]>;
  doctors: DoctorSummary[];
}) {
  return (
    <div className="pt-1">
      <p>
        Suggested department: <strong className="font-semibold">{department.name}</strong>
      </p>
      <ul className="mt-2 divide-y border-y empty:hidden">
        {doctors.map((doctor) => (
          <li key={doctor._id}>
            <Link
              href={`/doctors/${doctor._id}`}
              className="group flex items-center gap-3 py-3 outline-none focus-visible:bg-muted"
            >
              <DoctorPhoto
                src={doctor.image}
                alt=""
                width={48}
                height={48}
                className="size-12 shrink-0 rounded-md object-cover"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold underline-offset-4 group-hover:underline">
                  {doctor.name}
                </span>
                <span className="block truncate text-sm text-muted-foreground">
                  {doctor.city}, {formatFee(doctor.consultationFee)}
                </span>
              </span>
              <Rating value={doctor.avgRating} className="text-sm" />
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href={`/doctors?department=${department.slug}`}
        className="text-link mt-3 inline-block text-sm"
      >
        See all {department.name} doctors
      </Link>
    </div>
  );
}
