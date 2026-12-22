import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
};

const helpfulLinks = [
  { label: "Clinics & Departments", href: "/clinics-departments" },
  { label: "AI Health Assistant", href: "/ai-assistant" },
  { label: "Contact & Support", href: "/contact" },
];

/** Shown for any URL that doesn't match a page, and when a page calls notFound(). */
export default function NotFound() {
  return (
    <section className="container-page grid gap-x-16 gap-y-12 pt-12 sm:pt-20 lg:grid-cols-[1.6fr_1fr]">
      <div>
        <p className="text-muted-foreground">Error 404</p>
        <h1 className="mt-2 max-w-xl text-4xl sm:text-5xl">We couldn&apos;t find that page</h1>
        <p className="mt-5 max-w-lg text-lg text-pretty text-muted-foreground">
          The link may be broken, or the page may have moved. Your appointments and records are
          safe.
        </p>
        <div className="mt-8 flex flex-wrap gap-2">
          <Button size="lg" asChild>
            <Link href="/doctors">Find a specialist</Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>

      <nav aria-label="Other pages">
        <h2 className="text-lg">Or try one of these</h2>
        <ul className="mt-3 divide-y border-y">
          {helpfulLinks.map(({ label, href }) => (
            <li key={href}>
              <Link
                href={href}
                className="block py-3 font-medium underline-offset-4 outline-none hover:underline focus-visible:underline"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
