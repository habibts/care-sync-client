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
    <nav ref={navRef} aria-label="Dashboard" className="relative -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex gap-1 lg:flex-col">
        {links.map((link) => {
          const isActive =
            link.href === overview ? pathname === overview : pathname.startsWith(link.href);
          return (
            <li key={link.href} className="shrink-0">
              <Link
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors [&_svg]:size-4.5",
                  isActive
                    ? "bg-secondary text-secondary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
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
