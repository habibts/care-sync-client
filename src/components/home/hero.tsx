"use client";

import Image from "next/image";
import { MotionConfig, motion } from "motion/react";
import {
  BadgeCheck,
  Bot,
  CalendarCheck,
  CircleCheck,
  Lock,
  ShieldCheck,
  Star,
  Video,
} from "lucide-react";
import { featuredDoctors } from "@/data/sample-data";
import { formatFee } from "@/lib/format";
import { cn } from "@/lib/utils";
import { HeroSearch } from "./hero-search";

const previewDoctor = featuredDoctors[0];
const previewSlots = ["4:30 PM", "5:00 PM", "6:15 PM", "7:00 PM"];
const selectedSlot = "5:00 PM";

const trustPoints = [
  { icon: ShieldCheck, label: "BMDC-verified doctors" },
  { icon: CalendarCheck, label: "Guaranteed slots" },
  { icon: Lock, label: "Secure SSLCommerz payment" },
];

// Animation presets: each child of a `stagger` parent fades up one after another
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

export function Hero() {
  return (
    // reducedMotion="user": animations are skipped for people who turned on "reduce motion"
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden">
        {/* Soft brand glow in the background */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-32 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-brand-gradient opacity-[0.12] blur-3xl dark:opacity-20" />
        </div>

        <div className="container-page grid items-center gap-14 pt-12 pb-16 lg:grid-cols-[1.1fr_1fr] lg:pt-20 lg:pb-24">
          {/* Left: message + search */}
          <motion.div variants={stagger} initial="hidden" animate="show">
            <motion.p
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-sm text-muted-foreground shadow-sm"
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-success" />
              </span>
              Online & in-person consultations available today
            </motion.p>

            <motion.h1
              variants={fadeUp}
              className="mt-6 text-4xl font-extrabold leading-[1.1] sm:text-5xl lg:text-6xl"
            >
              Specialist care, <span className="text-brand-gradient">booked in minutes.</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground"
            >
              Find verified cardiologists, pediatricians and more. Pick a guaranteed slot, pay
              securely, and consult in person or by video — with AI guidance when you&apos;re not
              sure where to start.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-8 max-w-2xl">
              <HeroSearch />
            </motion.div>

            <motion.ul
              variants={fadeUp}
              className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground"
            >
              {trustPoints.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon className="size-4 text-primary" aria-hidden="true" />
                  {label}
                </li>
              ))}
            </motion.ul>
          </motion.div>

          {/* Right: product preview (decorative, so hidden from screen readers) */}
          {/* pt-14 leaves room above the card for the floating AI card */}
          <div aria-hidden="true" className="relative mx-auto w-full max-w-md pt-14 pb-6 lg:max-w-none">
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
              className="relative rounded-3xl border bg-card p-6 shadow-2xl shadow-primary/10"
            >
              <div className="flex items-start gap-4">
                <Image
                  src={previewDoctor.image}
                  alt=""
                  width={64}
                  height={64}
                  priority
                  className="size-16 rounded-2xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 font-heading font-semibold">
                    {previewDoctor.name}
                    <BadgeCheck className="size-4 text-primary" />
                  </p>
                  <p className="text-sm text-muted-foreground">{previewDoctor.specialization}</p>
                  <p className="mt-1 flex items-center gap-1 text-sm">
                    <Star className="size-4 fill-warning text-warning" />
                    <span className="font-medium">{previewDoctor.avgRating}</span>
                    <span className="text-muted-foreground">({previewDoctor.reviewCount} reviews)</span>
                  </p>
                </div>
                <p className="text-right">
                  <span className="block font-heading text-lg font-bold">
                    {formatFee(previewDoctor.consultationFee)}
                  </span>
                  <span className="text-xs text-muted-foreground">per visit</span>
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between text-sm">
                <span className="font-medium">Available today</span>
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Video className="size-4" /> Online & in-person
                </span>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {previewSlots.map((slot) => (
                  <span
                    key={slot}
                    className={cn(
                      "rounded-xl border py-2 text-center text-sm font-medium",
                      slot === selectedSlot
                        ? "border-transparent bg-brand-gradient text-primary-foreground shadow-md shadow-primary/25"
                        : "text-muted-foreground",
                    )}
                  >
                    {slot}
                  </span>
                ))}
              </div>
              <div className="mt-6 rounded-xl bg-primary py-3 text-center text-sm font-semibold text-primary-foreground">
                Book {selectedSlot} slot
              </div>
            </motion.div>

            {/* Floating card: AI triage */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0, y: [0, -6, 0] }}
              transition={{
                opacity: { duration: 0.5, delay: 0.6 },
                x: { duration: 0.5, delay: 0.6 },
                y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1.2 },
              }}
              className="absolute top-0 -left-3 flex max-w-[250px] items-start gap-3 rounded-2xl border bg-card p-3 shadow-xl sm:-left-8"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-highlight/15 text-highlight">
                <Bot className="size-5" />
              </span>
              <span className="text-xs leading-snug">
                <span className="block font-semibold">AI Health Assistant</span>
                <span className="text-muted-foreground">Based on your symptoms, a Cardiologist is recommended.</span>
              </span>
            </motion.div>

            {/* Floating card: payment confirmed */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0, y: [0, 6, 0] }}
              transition={{
                opacity: { duration: 0.5, delay: 0.8 },
                x: { duration: 0.5, delay: 0.8 },
                y: { duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 1.4 },
              }}
              className="absolute -right-3 bottom-0 flex items-center gap-3 rounded-2xl border bg-card p-3 shadow-xl sm:-right-8"
            >
              <span className="grid size-9 place-items-center rounded-xl bg-success/15 text-success-foreground">
                <CircleCheck className="size-5" />
              </span>
              <span className="text-xs leading-snug">
                <span className="block font-semibold">Payment confirmed</span>
                <span className="text-muted-foreground">
                  {formatFee(previewDoctor.consultationFee)} via SSLCommerz
                </span>
              </span>
            </motion.div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
