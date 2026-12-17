import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Bot, Building2, Headset, Search, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
};

const helpfulLinks = [
  { label: "Find Specialists", href: "/doctors", icon: Stethoscope },
  { label: "Clinics & Departments", href: "/clinics-departments", icon: Building2 },
  { label: "AI Health Assistant", href: "/ai-assistant", icon: Bot },
  { label: "Contact & Support", href: "/contact", icon: Headset },
];

/** Shown for any URL that doesn't match a page, and when a page calls notFound(). */
export default function NotFound() {
  return (
    <section className="relative overflow-hidden">
      {/* Soft brand glow behind the number */}
      <div
        className="pointer-events-none absolute top-10 left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-brand-gradient opacity-[0.1] blur-3xl dark:opacity-20"
        aria-hidden="true"
      />

      <div className="container-page relative flex flex-col items-center py-20 text-center sm:py-28">
        <p
          className="font-heading text-8xl font-extrabold tracking-tighter text-brand-gradient sm:text-9xl"
          aria-hidden="true"
        >
          404
        </p>
        <h1 className="mt-4 text-3xl font-bold text-balance sm:text-4xl">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-4 max-w-lg leading-relaxed text-pretty text-muted-foreground">
          The link may be broken, or the page may have moved. Your appointments and records are
          safe. Let&apos;s get you back to the right care.
        </p>

        <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Button size="lg" asChild>
            <Link href="/">
              <ArrowLeft /> Back to home
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href="/doctors">
              <Search /> Search specialists
            </Link>
          </Button>
        </div>

        <div className="mt-14 w-full max-w-2xl">
          <p className="text-sm font-medium text-muted-foreground">Or try one of these</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {helpfulLinks.map(({ label, href, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="group flex items-center gap-3 rounded-xl border bg-card p-4 text-left text-sm font-medium shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
                    <Icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <span className="group-hover:text-primary">{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
