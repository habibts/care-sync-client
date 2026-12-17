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
