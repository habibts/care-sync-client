import { Check } from "lucide-react";
import { Heartbeat } from "@/components/shared/heartbeat";

const benefits = [
  "Book times that belong only to you",
  "Find your prescriptions and visit notes",
  "Download receipts for every payment",
];

/**
 * Shared layout for Login and Register: the form on the left, and on wide screens
 * a solid panel on the right that runs to the edge of the window.
 */
export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    // -mb-*: the footer's usual gap would cut the panel off
    <div className="-mb-20 overflow-hidden sm:-mb-24">
      <div className="container-page grid lg:min-h-[calc(100dvh-8rem)] lg:grid-cols-[1.12fr_1fr]">
        <div className="mx-auto w-full max-w-md animate-enter py-10 sm:py-16 lg:mx-0">
          <h1 className="text-3xl sm:text-4xl">{title}</h1>
          <p className="mt-2 text-lg text-muted-foreground">{description}</p>
          <div className="mt-8">{children}</div>
        </div>

        <aside
          aria-label="Why have a CareSync account"
          className="relative hidden bg-board py-16 pl-16 text-board-foreground before:absolute before:inset-y-0 before:left-0 before:w-screen before:border-b before:border-board-border before:bg-board lg:block"
        >
          <div className="sticky top-32">
            <p className="font-heading text-3xl font-semibold">With an account you can</p>
            <Heartbeat className="mt-4 text-board-muted/70" />
            <ul className="mt-5 grid gap-3">
              {benefits.map((benefit, index) => (
                <li
                  key={benefit}
                  style={{ animationDelay: `${250 + index * 120}ms` }}
                  className="flex animate-enter items-center gap-3.5 rounded-lg border border-board-border bg-white/6 p-4 text-lg"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-md bg-board-foreground text-board">
                    <Check className="size-4.5" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
