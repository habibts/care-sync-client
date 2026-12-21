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

/** 1500 -> "৳1,500" (Bangladeshi taka) */
export function formatFee(amount: number) {
  return `৳${amount.toLocaleString("en-US")}`;
}

/**
 * ISO date-time -> "Fri, 18 Dec · 4:30 PM", always in Bangladesh time,
 * so the server and the browser render exactly the same text.
 */
export function formatSlot(iso: string) {
  const date = new Date(iso);
  const day = date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Asia/Dhaka",
  });
  const time = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  });
  return `${day} · ${time}`;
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
