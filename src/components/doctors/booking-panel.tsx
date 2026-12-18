"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, Hospital, Lock, Video } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatFee } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ConsultationMode, SlotDay } from "@/types";

const modeDetails: Record<ConsultationMode, { label: string; icon: typeof Video; note: string }> = {
  online: { label: "Online", icon: Video, note: "Video call link in your dashboard" },
  "in-person": { label: "In-person", icon: Hospital, note: "Visit the clinic at your time" },
};

/**
 * Pick a consultation type, a day and an open time, then book.
 * Booked times are shown but can't be chosen, so a slot is never offered twice.
 * Real booking needs a logged-in patient and the server (later steps); for now
 * the button asks the person to log in.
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
    // TODO (auth + booking steps): if logged in, POST /api/appointments to lock this slot,
    // then continue to SSLCommerz payment.
    toast.info("Please log in to confirm your booking", {
      description: `${day.weekday}, ${day.day} ${day.month} at ${selectedSlot.label} with ${doctorName}.`,
      action: {
        label: "Log in",
        onClick: () => router.push(`/login?redirect=${encodeURIComponent(`/doctors/${doctorId}`)}`),
      },
    });
  };

  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Book an appointment</h2>
          <p className="mt-1 text-sm text-muted-foreground">Times shown in Bangladesh time</p>
        </div>
        <p className="text-right">
          <span className="block font-heading text-2xl font-bold">{formatFee(fee)}</span>
          <span className="text-xs text-muted-foreground">per visit</span>
        </p>
      </div>

      {/* 1. Consultation type */}
      <fieldset className="mt-6">
        <legend className="text-sm font-semibold">Consultation type</legend>
        <div className={cn("mt-2 grid gap-2", modes.length > 1 && "grid-cols-2")}>
          {modes.map((option) => {
            const { label, icon: Icon, note } = modeDetails[option];
            const selected = option === mode;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={selected}
                onClick={() => setMode(option)}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  selected
                    ? "border-primary bg-secondary text-secondary-foreground"
                    : "hover:border-primary/40",
                )}
              >
                <span className="flex items-center gap-1.5 text-sm font-semibold">
                  <Icon className="size-4" aria-hidden="true" /> {label}
                </span>
                <span className={cn("text-xs", !selected && "text-muted-foreground")}>{note}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* 2. Day */}
      <fieldset className="mt-6">
        <legend className="text-sm font-semibold">Choose a day</legend>
        <div className="mt-2 grid grid-cols-5 gap-1.5">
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
                  "flex flex-col items-center rounded-xl border py-2 transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "hover:border-primary/40",
                )}
              >
                <span className={cn("text-xs", !selected && "text-muted-foreground")}>{option.weekday}</span>
                <span className="font-heading text-lg leading-tight font-bold">{option.day}</span>
                <span className={cn("text-[0.7rem]", !selected && "text-muted-foreground")}>
                  {open} open
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* 3. Time */}
      <fieldset className="mt-6">
        <legend className="text-sm font-semibold">Choose a time</legend>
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
                    "rounded-lg border px-2 py-2 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                    slot.isBooked && "cursor-not-allowed border-dashed text-muted-foreground/60 line-through",
                    !slot.isBooked && !selected && "hover:border-primary/50 hover:bg-secondary",
                    selected && "border-transparent bg-brand-gradient text-primary-foreground shadow-md",
                  )}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="mt-2 rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
            No open times on this day. Please choose another day.
          </p>
        )}
      </fieldset>

      {/* Summary + book */}
      <div className="mt-6 border-t pt-5">
        {selectedSlot ? (
          <p className="flex items-start gap-2 text-sm">
            <CalendarCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>
              <span className="font-semibold">
                {day.weekday}, {day.day} {day.month} · {selectedSlot.label}
              </span>
              <span className="text-muted-foreground"> · {modeDetails[mode].label} consultation</span>
            </span>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">Select a time to continue.</p>
        )}
        <Button size="lg" className="mt-4 h-11 w-full" disabled={!selectedSlot} onClick={book}>
          {selectedSlot ? `Book ${selectedSlot.label} · ${formatFee(fee)}` : "Book this slot"}
        </Button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="size-3.5" aria-hidden="true" /> Secure payment via SSLCommerz after booking
        </p>
      </div>
    </div>
  );
}
