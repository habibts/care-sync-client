"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { bookAppointment } from "@/app/actions/appointments";
import { startPageProgress } from "@/components/layout/page-progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";
import { formatFee, formatShortDay, formatTime } from "@/lib/format";
import { settle } from "@/lib/settle";
import { groupByDay } from "@/lib/slots";
import { cn } from "@/lib/utils";
import type { ConsultationMode, DoctorSlot } from "@/types";

const modeDetails: Record<ConsultationMode, { label: string; note: string }> = {
  online: { label: "Online", note: "Video link in your dashboard" },
  "in-person": { label: "In person", note: "At the clinic, at your time" },
};

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card";

/**
 * Pick a consultation type, a day and an open time, then book.
 * Booked times are shown but can't be chosen, so a slot is never offered twice.
 * Visitors are asked to log in first. The server decides if the time is still free.
 */
export function BookingPanel({
  doctorId,
  doctorName,
  fee,
  modes,
  slots,
}: {
  doctorId: string;
  doctorName: string;
  fee: number;
  modes: ConsultationMode[];
  slots: DoctorSlot[];
}) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [isBooking, startBooking] = useTransition();
  const [mode, setMode] = useState<ConsultationMode>(
    () => slots.find((slot) => !slot.isBooked)?.mode ?? modes[0],
  );
  const [date, setDate] = useState<string | null>(null);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [symptoms, setSymptoms] = useState("");

  // A "Book now" link ends in #book. The browser can't jump there on a fresh page load
  // because the page streams in after it checks, so scroll here once the panel exists.
  useEffect(() => {
    if (window.location.hash === "#book") {
      document.getElementById("book")?.scrollIntoView({ block: "start" });
    }
  }, []);

  const days = groupByDay(slots.filter((slot) => slot.mode === mode));
  const hasOpenTime = (day: (typeof days)[number]) => day.items.some((slot) => !slot.isBooked);
  // Until a day is chosen, show the first one with an open time
  const day = days.find((option) => option.date === date) ?? days.find(hasOpenTime) ?? days[0];
  const selectedSlot = day?.items.find((slot) => slot._id === slotId && !slot.isBooked);

  const book = () => {
    if (!selectedSlot) return;
    const { startsAt } = selectedSlot;
    const choice = `${formatShortDay(startsAt)} at ${formatTime(startsAt)} with ${doctorName}`;

    if (!session) {
      toast.info("Please log in to confirm your booking", {
        description: `${choice}.`,
        action: {
          label: "Log in",
          onClick: () => {
            const login = `/login?redirect=${encodeURIComponent(`/doctors/${doctorId}`)}`;
            startPageProgress(login);
            router.push(login);
          },
        },
      });
      return;
    }
    if (session.user.role !== "patient") {
      toast.info("Only patient accounts can book a visit.");
      return;
    }

    startBooking(async () => {
      const result = await settle(
        bookAppointment({ slotId: selectedSlot._id, startsAt, reason, symptoms }),
      );
      if (!result.ok) {
        setSlotId(null);
        toast.error("This time wasn't booked", { description: result.message });
        return;
      }
      toast.success("Your time is reserved", {
        description: `${choice}. Pay within an hour to confirm it.`,
      });
      startPageProgress("/dashboard/patient/appointments");
      router.push("/dashboard/patient/appointments");
    });
  };

  const heading = (
    <div className="flex items-baseline justify-between gap-4 border-b pb-4">
      <h2 className="text-xl">Book a visit</h2>
      <p className="font-heading text-xl font-semibold tabular-nums">{formatFee(selectedSlot?.fee ?? fee)}</p>
    </div>
  );

  if (slots.length === 0) {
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
                onClick={() => {
                  setMode(option);
                  setSlotId(null);
                }}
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

      {/* 2. Day. With more than five, the sixth is cut off to show that the row scrolls. */}
      {days.length > 0 && (
        <fieldset className="mt-6 min-w-0">
          <legend className="text-sm font-semibold">Day</legend>
          <div
            className={cn(
              "mt-2 grid snap-x divide-x overflow-x-auto rounded-md border border-input",
              days.length > 5 ? "auto-cols-[18.5%] grid-flow-col" : "grid-cols-5",
            )}
          >
            {days.map((option) => {
              const selected = option === day;
              const open = option.items.filter((slot) => !slot.isBooked).length;
              const [weekday, number] = formatShortDay(option.items[0].startsAt).split(/,? /);
              return (
                <button
                  key={option.date}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`${formatShortDay(option.items[0].startsAt)}, ${open} open ${open === 1 ? "slot" : "slots"}`}
                  onClick={() => {
                    setDate(option.date);
                    setSlotId(null);
                  }}
                  className={cn(
                    "flex snap-start flex-col items-center py-2 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                    selected ? "bg-primary text-primary-foreground" : "hover:bg-accent",
                  )}
                >
                  <span className={cn("text-xs", !selected && "text-muted-foreground")}>{weekday}</span>
                  <span className="font-heading text-xl leading-tight font-semibold tabular-nums">
                    {number}
                  </span>
                  <span className={cn("text-xs", !selected && "text-muted-foreground")}>{open} open</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* 3. Time */}
      <fieldset className="mt-6">
        <legend className="text-sm font-semibold">
          Time <span className="font-normal text-muted-foreground">(Bangladesh time)</span>
        </legend>
        {day && hasOpenTime(day) ? (
          <div className="mt-2 grid grid-cols-3 gap-2">
            {day.items.map((slot) => {
              const selected = slot === selectedSlot;
              const label = formatTime(slot.startsAt);
              return (
                <button
                  key={slot._id}
                  type="button"
                  disabled={slot.isBooked}
                  aria-pressed={selected}
                  aria-label={slot.isBooked ? `${label}, already booked` : label}
                  onClick={() => setSlotId(slot._id)}
                  className={cn(
                    "rounded-md border py-2 text-sm font-medium tabular-nums transition-[color,background-color,border-color,scale] duration-200 active:scale-95",
                    focusRing,
                    slot.isBooked && "cursor-not-allowed border-transparent text-muted-foreground line-through",
                    !slot.isBooked && !selected && "border-input hover:border-primary hover:bg-secondary/60",
                    selected && "border-primary bg-primary text-primary-foreground",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="mt-2 rounded-md bg-muted px-4 py-3.5 text-sm text-muted-foreground">
            {days.length > 0
              ? "No open times on this day. Please choose another day."
              : "No open times for this type of visit."}
          </p>
        )}
      </fieldset>

      {/* 4. For the doctor, once a time is chosen */}
      {selectedSlot && (
        <div className="mt-6 grid animate-enter gap-4">
          <div className="grid gap-2">
            <Label htmlFor="visit-reason">
              Reason for the visit <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="visit-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={200}
              placeholder="Headaches a few times a week"
              className="h-11"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="visit-symptoms">
              Symptoms <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="visit-symptoms"
              value={symptoms}
              onChange={(event) => setSymptoms(event.target.value)}
              maxLength={1000}
              rows={3}
              aria-describedby="visit-symptoms-help"
            />
            <p id="visit-symptoms-help" className="text-xs text-muted-foreground">
              Only your doctor can read this.
            </p>
          </div>
        </div>
      )}

      {/* Summary + book */}
      <div className="mt-6 border-t pt-4">
        <p className="text-sm">
          {selectedSlot ? (
            <>
              <span className="font-semibold">
                {formatShortDay(selectedSlot.startsAt)} at {formatTime(selectedSlot.startsAt)}
              </span>
              , {modeDetails[mode].label.toLowerCase()}
            </>
          ) : (
            <span className="text-muted-foreground">Choose a time to continue.</span>
          )}
        </p>
        <Button
          size="lg"
          className="mt-3 h-12 w-full text-base"
          disabled={!selectedSlot || isBooking}
          onClick={book}
        >
          {isBooking
            ? "Booking…"
            : selectedSlot
              ? `Book ${formatTime(selectedSlot.startsAt)}`
              : "Book this time"}
        </Button>
        <p className="mt-3 text-xs text-muted-foreground">
          We keep the time for you for one hour. Pay online in that hour to confirm it.
        </p>
      </div>
    </div>
  );
}
