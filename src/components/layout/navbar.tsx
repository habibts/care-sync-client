"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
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
import { authClient } from "@/lib/auth-client";
import { mainNav } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

/** "/" only matches the home page; other links also match their sub-pages */
function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

const onBoard =
  "text-board-foreground hover:bg-white/14 hover:text-board-foreground focus-visible:ring-board-foreground aria-expanded:bg-white/14 aria-expanded:text-board-foreground dark:hover:bg-white/14";

/**
 * Site-wide navigation bar. Dark teal, so on the home page it runs into the hero.
 * Visitors see Login and Register; logged-in people see their avatar, name, role and a menu.
 * The session is read in the browser, so public pages stay fast and still work
 * when the database can't be reached.
 */
export function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const user = session && { ...session.user, role: session.user.role as Role };
  const pathname = usePathname();
  const [pointedAt, setPointedAt] = useState<string | null>(null);

  // The highlight follows the pointer, then goes back to the current page
  const current = mainNav.find((link) => isActive(pathname, link.href))?.href;
  const highlighted = pointedAt ?? current;

  return (
    <header className="sticky top-0 z-40 w-full bg-board text-board-foreground print:hidden">
      <nav
        className="container-page flex h-18 items-center justify-between gap-4 xl:grid xl:grid-cols-[1fr_auto_1fr]"
        aria-label="Main"
      >
        <Logo className="justify-self-start focus-visible:ring-board-foreground [&_svg]:text-board-foreground" />

        {/* Desktop links (lg and up; short labels between 1024 and 1279px so they fit) */}
        <MotionConfig reducedMotion="user">
          {/* layoutRoot: the bar is sticky, so the highlight must ignore page scrolling */}
          <motion.ul
            layoutRoot
            className="hidden gap-1 lg:flex"
            onPointerLeave={() => setPointedAt(null)}
          >
            {mainNav.map((link) => {
              const active = link.href === current;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    onPointerEnter={(event) => {
                      // Taps have no "leave", so on touch screens the highlight stays put
                      if (event.pointerType === "mouse") setPointedAt(link.href);
                    }}
                    className={cn(
                      "relative flex h-10 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-board-muted transition-colors outline-none hover:text-board-foreground focus-visible:text-board-foreground focus-visible:ring-2 focus-visible:ring-board-foreground xl:px-3.5",
                      active && "font-semibold text-board-foreground",
                    )}
                  >
                    {link.href === highlighted && (
                      <motion.span
                        layoutId="nav-highlight"
                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                        className="absolute inset-0 rounded-md bg-white/14"
                      />
                    )}
                    <span className="relative xl:hidden">{link.shortLabel}</span>
                    <span className="relative hidden xl:inline">{link.label}</span>
                  </Link>
                </li>
              );
            })}
          </motion.ul>
        </MotionConfig>

        <div className="flex items-center gap-1.5 justify-self-end">
          <ThemeToggle className={onBoard} />

          {isPending ? (
            // Holds the space, so nothing jumps or shows the wrong buttons for a moment
            <div className="h-9 w-11 sm:w-40" aria-hidden="true" />
          ) : user ? (
            <UserMenu user={user} />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button variant="ghost" className={onBoard} asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button
                className="bg-board-foreground text-board hover:bg-white focus-visible:ring-board-foreground dark:text-background"
                asChild
              >
                <Link href="/register">Register</Link>
              </Button>
            </div>
          )}

          {/* Slide-out menu (below the lg breakpoint) */}
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon-lg"
                className={cn(onBoard, "lg:hidden")}
                aria-label="Open menu"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <SheetHeader>
                <SheetTitle className="sr-only">CareSync menu</SheetTitle>
                <SheetDescription className="sr-only">Site navigation links</SheetDescription>
                <Logo />
              </SheetHeader>
              <ul className="mx-4 grid gap-1">
                {mainNav.map((link, index) => {
                  const active = link.href === current;
                  return (
                    <li
                      key={link.href}
                      className="animate-enter"
                      style={{ animationDelay: `${80 + index * 50}ms` }}
                    >
                      <SheetClose asChild>
                        <Link
                          href={link.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "block rounded-lg px-4 py-3 font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
                            active &&
                              "bg-secondary font-semibold text-secondary-foreground hover:bg-secondary",
                          )}
                        >
                          {link.label}
                        </Link>
                      </SheetClose>
                    </li>
                  );
                })}
              </ul>
              {!isPending && !user && (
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
