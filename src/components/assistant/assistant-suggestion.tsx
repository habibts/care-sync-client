import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight, Star } from "lucide-react";
import { DepartmentIcon } from "@/components/shared/department-icon";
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
    <div className="overflow-hidden rounded-2xl border bg-background">
      <p className="flex items-center gap-2.5 border-b px-4 py-3 text-sm">
        <DepartmentIcon name={department.icon} className="size-5 shrink-0 text-primary" />
        <span>
          Suggested department: <strong className="font-semibold">{department.name}</strong>
        </span>
      </p>
      <ul className="divide-y">
        {doctors.map((doctor) => (
          <li key={doctor._id}>
            <Link
              href={`/doctors/${doctor._id}`}
              className="flex items-center gap-3 px-4 py-3 transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted"
            >
              <Image
                src={doctor.image}
                alt=""
                width={44}
                height={44}
                className="size-11 shrink-0 rounded-xl object-cover"
              />
              <span className="min-w-0 flex-1 text-sm">
                <span className="block truncate font-semibold">{doctor.name}</span>
                <span className="block truncate text-muted-foreground">
                  {doctor.city} · {formatFee(doctor.consultationFee)}
                </span>
              </span>
              <span className="flex items-center gap-1 text-sm font-medium">
                <Star className="size-4 fill-warning text-warning" aria-hidden="true" />
                <span className="sr-only">Rating</span>
                {doctor.avgRating.toFixed(1)}
              </span>
              <ChevronRight
                className="hidden size-4 text-muted-foreground sm:block"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href={`/doctors?department=${department.slug}`}
        className="flex items-center gap-1.5 border-t px-4 py-3 text-sm font-medium text-primary outline-none hover:underline focus-visible:underline"
      >
        See all {department.name} doctors <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
