"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { formatFee } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ConsultationMode, SlotDay } from "@/types";

const modeDetails: Record<ConsultationMode, { label: string; note: string }> = {
  online: { label: "Online", note: "Video link in your dashboard" },
  "in-person": { label: "In person", note: "At the clinic, at your time" },
};

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card";

/**
 * Pick a consultation type, a day and an open time, then book.
 * Booked times are shown but can't be chosen, so a slot is never offered twice.
 * Visitors are asked to log in first. Real booking comes with the server's booking step.
 */
export function BookingPanel({
  doctorId,
  doctorName,
  fee,
  modes,
  days,
}: {
  doctorId: string;
  doctorName: string;
  fee: number;
  modes: ConsultationMode[];
  days: SlotDay[];
}) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [mode, setMode] = useState<ConsultationMode>(modes[0]);
  const [dayIndex, setDayIndex] = useState(() =>
    Math.max(0, days.findIndex((day) => day.slots.some((slot) => !slot.isBooked))),
  );
  const [slotId, setSlotId] = useState<string | null>(null);

  // A "Book now" link ends in #book. The browser can't jump there on a fresh page load
  // because the page streams in after it checks, so scroll here once the panel exists.
  useEffect(() => {
    if (window.location.hash === "#book") {
      document.getElementById("book")?.scrollIntoView({ block: "start" });
    }
  }, []);

  const day = days[dayIndex];
  const selectedSlot = day?.slots.find((slot) => slot._id === slotId);
  const openCount = (index: number) => days[index].slots.filter((slot) => !slot.isBooked).length;

  const book = () => {
    if (!selectedSlot) return;
    const choice = `${day.weekday}, ${day.day} ${day.month} at ${selectedSlot.label} with ${doctorName}.`;

    if (session) {
      // TODO (booking step): POST /api/appointments to lock this slot, then continue to
      // SSLCommerz payment. Only patients can book.
      toast.info("This time is free, but booking isn't connected yet", { description: choice });
      return;
    }
    toast.info("Please log in to confirm your booking", {
      description: choice,
      action: {
        label: "Log in",
        onClick: () => router.push(`/login?redirect=${encodeURIComponent(`/doctors/${doctorId}`)}`),
      },
    });
  };

  const heading = (
    <div className="flex items-baseline justify-between gap-4 border-b pb-4">
      <h2 className="text-xl">Book a visit</h2>
      <p className="font-heading text-xl font-semibold tabular-nums">{formatFee(fee)}</p>
    </div>
  );

  if (days.length === 0) {
    return (
      <div className="surface p-5 shadow-lift sm:p-6">
        {heading}
        <p className="mt-5">This doctor has no open times right now.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Please check again later, or choose another doctor.
        </p>
      </div>
    );
  }

  return (
    <div className="surface p-5 shadow-lift sm:p-6">
      {heading}

      {/* 1. Consultation type */}
      <fieldset className="mt-5">
        <legend className="text-sm font-semibold">Consultation type</legend>
        <div className={cn("mt-2 grid gap-2", modes.length > 1 && "grid-cols-2")}>
          {modes.map((option) => {
            const { label, note } = modeDetails[option];
            const selected = option === mode;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={selected}
                onClick={() => setMode(option)}
                className={cn(
                  "rounded-md border px-3 py-2.5 text-left transition-colors",
                  focusRing,
                  selected ? "border-primary bg-secondary/60" : "border-input hover:border-foreground/50",
                )}
              >
                <span className="block text-sm font-semibold">{label}</span>
                <span className="block text-xs text-muted-foreground">{note}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* 2. Day */}
      <fieldset className="mt-6">
        <legend className="text-sm font-semibold">Day</legend>
        <div className="mt-2 grid grid-cols-5 divide-x rounded-md border border-input">
          {days.map((option, index) => {
            const selected = index === dayIndex;
            const open = openCount(index);
            return (
              <button
                key={option.date}
                type="button"
                aria-pressed={selected}
                aria-label={`${option.weekday} ${option.day} ${option.month}, ${open} open ${open === 1 ? "slot" : "slots"}`}
                onClick={() => {
                  setDayIndex(index);
                  setSlotId(null);
                }}
                className={cn(
                  "flex flex-col items-center py-2 transition-colors first:rounded-l-[6px] last:rounded-r-[6px] focus-visible:z-10",
                  focusRing,
                  selected ? "bg-primary text-primary-foreground" : "hover:bg-accent",
                )}
              >
                <span className={cn("text-xs", !selected && "text-muted-foreground")}>{option.weekday}</span>
                <span className="font-heading text-xl leading-tight font-semibold tabular-nums">
                  {option.day}
                </span>
                <span className={cn("text-xs", !selected && "text-muted-foreground")}>
                  {open} open
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* 3. Time */}
      <fieldset className="mt-6">
        <legend className="text-sm font-semibold">
          Time <span className="font-normal text-muted-foreground">(Bangladesh time)</span>
        </legend>
        {day && day.slots.some((slot) => !slot.isBooked) ? (
          <div className="mt-2 grid grid-cols-3 gap-2">
            {day.slots.map((slot) => {
              const selected = slot._id === slotId;
              return (
                <button
                  key={slot._id}
                  type="button"
                  disabled={slot.isBooked}
                  aria-pressed={selected}
                  aria-label={slot.isBooked ? `${slot.label}, already booked` : slot.label}
                  onClick={() => setSlotId(slot._id)}
                  className={cn(
                    "rounded-md border py-2 text-sm font-medium tabular-nums transition-[color,background-color,border-color,scale] duration-200 active:scale-95",
                    focusRing,
                    slot.isBooked && "cursor-not-allowed border-transparent text-muted-foreground line-through",
                    !slot.isBooked && !selected && "border-input hover:border-primary hover:bg-secondary/60",
                    selected && "border-primary bg-primary text-primary-foreground",
                  )}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="mt-2 rounded-md bg-muted px-4 py-3.5 text-sm text-muted-foreground">
            No open times on this day. Please choose another day.
          </p>
        )}
      </fieldset>

      {/* Summary + book */}
      <div className="mt-6 border-t pt-4">
        <p className="text-sm">
          {selectedSlot ? (
            <>
              <span className="font-semibold">
                {day.weekday}, {day.day} {day.month} at {selectedSlot.label}
              </span>
              , {modeDetails[mode].label.toLowerCase()}
            </>
          ) : (
            <span className="text-muted-foreground">Choose a time to continue.</span>
          )}
        </p>
        <Button size="lg" className="mt-3 h-12 w-full text-base" disabled={!selectedSlot} onClick={book}>
          {selectedSlot ? `Book ${selectedSlot.label}` : "Book this time"}
        </Button>
        <p className="mt-3 text-xs text-muted-foreground">
          You pay the fee through SSLCommerz after booking.
        </p>
      </div>
    </div>
  );
}
