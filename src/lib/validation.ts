// Checks shared by every form. The server repeats them, because a browser check can be skipped.

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

/** A Bangladeshi mobile number: 01712345678 or +880 1712-345678. */
export const isMobileNumber = (value: string) =>
  /^(\+?880|0)1[3-9]\d{8}$/.test(value.replace(/[\s-]/g, ""));

/** The password rules from the assignment. Shown as a live checklist on the register page. */
export const passwordRules = [
  { label: "At least 6 characters", test: (value: string) => value.length >= 6 },
  { label: "One uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { label: "One lowercase letter", test: (value: string) => /[a-z]/.test(value) },
];

export const isStrongPassword = (value: string) => passwordRules.every((rule) => rule.test(value));

/** True for a complete https:// address, which is what a profile photo needs. */
export function isHttpsUrl(value: string) {
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" && url.hostname.includes(".");
  } catch {
    return false;
  }
}

/** "MBBS, MD, mbbs" -> ["MBBS", "MD"], without empty or repeated ones */
export function splitList(value: string) {
  const items = value.split(/[,\n]/).map((item) => item.trim()).filter(Boolean);
  const first = (item: string) =>
    items.findIndex((other) => other.toLowerCase() === item.toLowerCase());
  return items.filter((item, index) => first(item) === index);
}

/**
 * Where to go after login. Only paths inside CareSync are allowed, so a link like
 * /login?redirect=https://fake-site.com can't send people to another website.
 */
export function safeRedirect(value: string | string[] | undefined): string | undefined {
  if (typeof value !== "string" || !value.startsWith("/")) return undefined;
  const base = "https://caresync.invalid";
  try {
    const url = new URL(value, base);
    // "/a/..//fake-site.com" is cleaned up to "//fake-site.com", which browsers open as a website.
    if (url.origin !== base || url.pathname.startsWith("//")) return undefined;
    return url.pathname + url.search + url.hash;
  } catch {
    return undefined;
  }
}
