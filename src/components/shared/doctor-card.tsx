import Image from "next/image";
import Link from "next/link";
import {
  Award,
  BadgeCheck,
  Building2,
  CalendarClock,
  Hospital,
  MapPin,
  Star,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatFee, formatSlot } from "@/lib/format";
import type { DoctorSummary } from "@/types";

/**
 * Doctor summary card, reused on the home page and the All Doctors page.
 * Equal heights: the card fills its grid cell (h-full) and the footer is pushed
 * to the bottom (mt-auto); long names and clinics are clamped to fixed lines.
 */
export function DoctorCard({ doctor }: { doctor: DoctorSummary }) {
  const profileHref = `/doctors/${doctor._id}`;

  return (
    <article className="group flex h-full min-w-0 flex-col rounded-2xl border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5">
      {/* Header: photo, name, specialty, rating */}
      <div className="flex gap-4">
        <Image
          src={doctor.image}
          alt={`Portrait of ${doctor.name}`}
          width={72}
          height={72}
          className="size-18 shrink-0 rounded-2xl object-cover"
        />
        <div className="min-w-0">
          <h3 className="flex items-center gap-1.5 font-heading text-lg leading-tight font-semibold">
            <Link href={profileHref} className="truncate hover:text-primary">
              {doctor.name}
            </Link>
            {doctor.isVerifiedBadge && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <BadgeCheck
                    className="size-4.5 shrink-0 text-primary"
                    aria-label="Verified specialist"
                    role="img"
                  />
                </TooltipTrigger>
                <TooltipContent>Credentials verified by CareSync</TooltipContent>
              </Tooltip>
            )}
          </h3>
          <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
            {doctor.specialization}
          </p>
          <p className="mt-1.5 flex items-center gap-1 text-sm">
            <Star className="size-4 fill-warning text-warning" aria-hidden="true" />
            <span className="font-semibold">{doctor.avgRating.toFixed(1)}</span>
            <span className="text-muted-foreground">({doctor.reviewCount} reviews)</span>
          </p>
        </div>
      </div>

      {/* Details */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        <Badge variant="secondary">{doctor.department.name}</Badge>
        {doctor.modes.includes("online") && (
          <Badge variant="outline" className="gap-1">
            <Video className="size-3" aria-hidden="true" /> Online
          </Badge>
        )}
        {doctor.modes.includes("in-person") && (
          <Badge variant="outline" className="gap-1">
            <Hospital className="size-3" aria-hidden="true" /> In-person
          </Badge>
        )}
      </div>

      <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
        <li className="flex items-center gap-2">
          <Building2 className="size-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 truncate">{doctor.clinic.name}</span>
        </li>
        <li className="flex items-center gap-2">
          <MapPin className="size-4 shrink-0" aria-hidden="true" />
          {doctor.city}
        </li>
        <li className="flex items-center gap-2">
          <Award className="size-4 shrink-0" aria-hidden="true" />
          {/* min-w-0 lets this text shrink and truncate instead of widening the card */}
          <span className="min-w-0 truncate">
            {doctor.experienceYears} yrs experience · {doctor.qualifications.join(", ")}
          </span>
        </li>
      </ul>

      {/* Footer: pushed to the bottom so every card lines up */}
      <div className="mt-auto pt-5">
        <div className="flex items-end justify-between gap-3 border-t pt-4">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarClock className="size-3.5" aria-hidden="true" /> Next available
            </p>
            <p className="mt-0.5 truncate text-sm font-medium">{formatSlot(doctor.nextAvailable)}</p>
          </div>
          <p className="shrink-0 text-right">
            <span className="block font-heading text-lg font-bold">
              {formatFee(doctor.consultationFee)}
            </span>
            <span className="text-xs text-muted-foreground">per visit</span>
          </p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button variant="outline" size="lg" asChild>
            <Link href={profileHref}>View profile</Link>
          </Button>
          <Button size="lg" asChild>
            <Link href={`${profileHref}#book`}>Book now</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
