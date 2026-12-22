"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export type DashboardLink = { label: string; href: string; icon: React.ReactNode };

/** Side menu on wide screens; a row that scrolls sideways on phones. */
export function DashboardNav({ links }: { links: DashboardLink[] }) {
  const pathname = usePathname();
  // The first link is the overview, whose address is the start of all the others.
  const overview = links[0]?.href;
  const navRef = useRef<HTMLElement>(null);

  // On phones the current page's link can be off to the side, so bring it into view.
  useEffect(() => {
    const nav = navRef.current;
    const current = nav?.querySelector<HTMLElement>("[aria-current=page]");
    if (nav && current) nav.scrollLeft = current.offsetLeft - 16;
  }, [pathname]);

  return (
    <nav ref={navRef} aria-label="Dashboard" className="relative overflow-x-auto overflow-y-hidden border-b max-lg:-mx-4 max-lg:px-4 max-lg:sm:-mx-6 max-lg:sm:px-6 lg:border-b-0">
      <ul className="flex gap-x-6 lg:flex-col lg:gap-0.5">
        {links.map((link) => {
          const isActive =
            link.href === overview ? pathname === overview : pathname.startsWith(link.href);
          return (
            <li key={link.href} className="shrink-0">
              <Link
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  // A row of tabs on phones, a menu with icons on wide screens
                  "-mb-px flex items-center gap-2.5 border-b-2 border-transparent py-3 text-sm font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset lg:mb-0 lg:rounded-md lg:border-b-0 lg:px-3 lg:py-2 lg:font-medium [&_svg]:hidden [&_svg]:transition-transform hover:[&_svg]:scale-115 lg:[&_svg]:block lg:[&_svg]:size-4.5",
                  isActive
                    ? "border-primary text-foreground lg:bg-primary lg:text-primary-foreground lg:shadow-card lg:font-semibold"
                    : "text-muted-foreground hover:text-foreground lg:hover:bg-muted",
                )}
              >
                {link.icon} {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
