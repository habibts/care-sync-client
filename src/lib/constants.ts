import type { Role } from "@/types";

// Site-wide settings used by the navbar, footer, contact page and metadata.

export const siteConfig = {
  name: "CareSync",
  tagline: "Next-Gen Telehealth & Specialist Care",
  description:
    "Find verified specialists, book guaranteed consultation slots, pay securely, and get AI-guided health triage — in person or online.",
  supportPhone: "+880 9610-227797",
  emergencyPhone: "999",
  supportEmail: "support@caresync.com.bd",
  address: "House 42, Road 11, Banani, Dhaka 1213",
  supportHours: "Every day, 8:00 AM to 10:00 PM",
  // Banani Road 11, used by the map on the contact page
  map: { lat: 23.7902, lng: 90.4066 },
} as const;

/** Address of our Express server (care-sync-server) */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/+$/, "");

/** Navbar links, in the order the assignment lists them */
// shortLabel is shown in the navbar on medium-wide screens (1024–1279px)
// so all five links fit; the full label is used everywhere else.
export const mainNav = [
  { label: "Home", shortLabel: "Home", href: "/" },
  { label: "Find Specialists", shortLabel: "Specialists", href: "/doctors" },
  { label: "Clinics & Departments", shortLabel: "Clinics", href: "/clinics-departments" },
  { label: "How It Works", shortLabel: "How It Works", href: "/how-it-works" },
  { label: "AI Health Assistant", shortLabel: "AI Assistant", href: "/ai-assistant" },
] as const;

export const footerNav = {
  platform: [
    { label: "Find Specialists", href: "/doctors" },
    { label: "Clinics & Departments", href: "/clinics-departments" },
    { label: "AI Health Assistant", href: "/ai-assistant" },
    { label: "How It Works", href: "/how-it-works" },
  ],
  company: [
    { label: "About Us", href: "/about" },
    { label: "Contact & Support", href: "/contact" },
    { label: "Join as a Doctor", href: "/register?role=operator" },
  ],
} as const;

export const socialLinks = [
  { label: "X", href: "https://x.com", icon: "x" },
  { label: "Facebook", href: "https://facebook.com", icon: "facebook" },
  { label: "LinkedIn", href: "https://linkedin.com", icon: "linkedin" },
  { label: "YouTube", href: "https://youtube.com", icon: "youtube" },
] as const;

/** How each role is shown to people */
export const roleLabels = { patient: "Patient", operator: "Doctor", admin: "Admin" } as const;

/** For choosing a city in a form */
export const cityOptions = [
  "Barishal",
  "Chattogram",
  "Dhaka",
  "Khulna",
  "Mymensingh",
  "Rajshahi",
  "Rangpur",
  "Sylhet",
].map((city) => ({ value: city, label: city }));

/** Dashboard home for each role, used by the navbar dropdown and redirects */
export const dashboardRoutes = {
  patient: "/dashboard/patient",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
} as const;

/**
 * The page to open after logging in. Someone on the way to "/dashboard", or to the dashboard of
 * another role, goes straight to their own. Otherwise the page is empty until the redirect is done.
 */
export function pageAfterLogin(redirect: string, role: Role): string {
  const own = dashboardRoutes[role];
  return redirect.startsWith("/dashboard") && !redirect.startsWith(own) ? own : redirect;
}
