// Small formatting helpers shared across the UI.

/** "Dr. Farhana Rahman" -> "FR" (used for avatar fallbacks) */
export function getInitials(name: string) {
  return name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** The number people see for a booking, e.g. "CS-9BF9C51E". It's the end of the long ID. */
export const bookingNumber = (id: string) => `CS-${id.slice(-8).toUpperCase()}`;

/** 1500 -> "৳ 1,500" (Bangladeshi taka). \u202f is a narrow space that never breaks the line. */
export function formatFee(amount: number) {
  return `৳\u202f${amount.toLocaleString("en-US")}`;
}

/**
 * ISO date-time -> "Fri, 18 Dec · 4:30 PM", always in Bangladesh time,
 * so the server and the browser render exactly the same text.
 */
export function formatSlot(iso: string) {
  return `${formatShortDay(iso)} · ${formatTime(iso)}`;
}

/** ISO date-time -> "18 Dec 2026", always in Bangladesh time. */
export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
}

/** ISO date-time -> "4:30 PM", always in Bangladesh time. */
export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  });
}

/** ISO date-time -> "Fri, 18 Dec", always in Bangladesh time. */
export function formatShortDay(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Asia/Dhaka",
  });
}

/** ISO date-time -> "Tuesday, 22 December", always in Bangladesh time. */
export function formatLongDay(iso: string) {
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Date(iso).toLocaleDateString("en-GB", { ...options, timeZone: "Asia/Dhaka" });
  return `${part({ weekday: "long" })}, ${part({ day: "numeric", month: "long" })}`;
}

/** ISO date-time -> "2026-12-22", the day in Bangladesh. For grouping and for date fields. */
export function toDateKey(iso: string) {
  return new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
}

/** ISO date-time -> "16:30", in Bangladesh time. For time fields. */
export function toTimeKey(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  });
}
