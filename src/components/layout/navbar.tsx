"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { mainNav } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/types";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

/** "/" only matches the home page; other links also match their sub-pages */
function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/**
 * Site-wide navigation bar.
 * `user` is null for visitors (shows Login / Register) and a session user once
 * Better Auth is connected (shows avatar, name, role badge and the dropdown).
 */
export function Navbar({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  // Show a border and shadow once the page scrolls, so the bar separates from content
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b border-transparent bg-background/80 backdrop-blur-md transition-[border-color,box-shadow]",
        scrolled && "border-border shadow-sm",
      )}
    >
      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label="Main">
        <Logo />

        {/* Desktop links (xl and up; five links + auth buttons need ~1280px) */}
        <ul className="hidden items-center gap-1 xl:flex">
          {mainNav.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                    active && "bg-secondary text-secondary-foreground hover:bg-secondary",
                  )}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />

          {user ? (
            <UserMenu user={user} />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button variant="ghost" size="lg" className="px-3" asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button size="lg" className="px-4" asChild>
                <Link href="/register">Register</Link>
              </Button>
            </div>
          )}

          {/* Slide-out menu (below the xl breakpoint) */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon-lg" className="xl:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <SheetHeader>
                <SheetTitle className="sr-only">CareSync menu</SheetTitle>
                <SheetDescription className="sr-only">Site navigation links</SheetDescription>
                <Logo />
              </SheetHeader>
              <ul className="flex flex-col gap-1 px-4">
                {mainNav.map((link) => {
                  const active = isActive(pathname, link.href);
                  return (
                    <li key={link.href}>
                      <SheetClose asChild>
                        <Link
                          href={link.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "block rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
                            active && "bg-secondary text-secondary-foreground",
                          )}
                        >
                          {link.label}
                        </Link>
                      </SheetClose>
                    </li>
                  );
                })}
              </ul>
              {!user && (
                <div className="mt-auto grid gap-2 p-4">
                  <SheetClose asChild>
                    <Button variant="outline" size="lg" asChild>
                      <Link href="/login">Login</Link>
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button size="lg" asChild>
                      <Link href="/register">Register</Link>
                    </Button>
                  </SheetClose>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
