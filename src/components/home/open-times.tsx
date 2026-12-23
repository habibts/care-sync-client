"use client";

import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { DoctorPhoto } from "@/components/shared/doctor-photo";
import { formatFee, formatShortDay, formatTime } from "@/lib/format";
import type { DoctorSummary } from "@/types";

const CARDS = 4;

const popularSearches = [
  { label: "Cardiology", query: "department=cardiology" },
  { label: "Pediatrics", query: "department=pediatrics" },
  { label: "Dermatology", query: "department=dermatology" },
  { label: "Doctors in Dhaka", query: "city=Dhaka" },
];

/** The earliest open time of each doctor. Opens the doctor's page at the booking form. */
export function OpenTimes({
  doctors,
  departmentName,
}: {
  doctors: DoctorSummary[];
  departmentName?: string;
}) {
  const cards = doctors
    .flatMap((doctor) =>
      doctor.nextAvailable ? [{ doctor, opensAt: doctor.nextAvailable }] : [],
    )
    .slice(0, CARDS);

  return (
    <div className="pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <h2 className="text-xl" aria-live="polite">
          Next open times{departmentName && ` in ${departmentName}`}
        </h2>
        <p className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
          <span className="text-muted-foreground">Often searched:</span>
          {popularSearches.map((item) => (
            <Link key={item.label} href={`/doctors?${item.query}`} className="text-link">
              {item.label}
            </Link>
          ))}
        </p>
      </div>

      {/* The fixed height stops the page from jumping when a search has fewer cards */}
      <div className="mt-4 xl:min-h-40">
        {cards.length === 0 ? (
          <p className="surface p-5 text-muted-foreground">
            No open times match this search. Try another city or specialty.
          </p>
        ) : (
          <MotionConfig reducedMotion="user" transition={{ duration: 0.25, ease: "easeOut" }}>
            <ul className="grid gap-3 sm:grid-cols-2 lg:gap-4 xl:grid-cols-4">
              <AnimatePresence initial={false} mode="popLayout">
                {cards.map(({ doctor, opensAt }, index) => (
                  <motion.li
                    key={doctor._id}
                    layout="position"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <Link
                      href={`/doctors/${doctor._id}#book`}
                      // On the first load the cards arrive one after another (CSS only)
                      style={{ animationDelay: `${320 + index * 80}ms` }}
                      className="group surface surface-hover block animate-enter p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="flex items-baseline justify-between gap-3 border-b pb-3">
                        <span className="font-heading text-2xl leading-none font-semibold text-primary tabular-nums">
                          {formatTime(opensAt)}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {formatShortDay(opensAt)}
                        </span>
                      </span>
                      <span className="mt-3 flex items-center gap-3">
                        <DoctorPhoto
                          src={doctor.image}
                          alt=""
                          width={56}
                          height={56}
                          className="size-14 rounded-lg object-cover"
                        />
                        <span className="min-w-0 text-sm">
                          <span className="block truncate text-base font-semibold">
                            {doctor.name}
                          </span>
                          <span className="block truncate text-muted-foreground">
                            {doctor.specialization}
                          </span>
                          <span className="block truncate text-muted-foreground tabular-nums">
                            {doctor.city}, {formatFee(doctor.consultationFee)}
                          </span>
                        </span>
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </MotionConfig>
        )}
      </div>
    </div>
  );
}
