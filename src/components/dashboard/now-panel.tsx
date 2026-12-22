import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Heartbeat } from "@/components/shared/heartbeat";
import { formatLongDay, formatTime } from "@/lib/format";

/** The one thing that matters next: when it is on the left, who it is with on the right. */
export function NowPanel({
  title,
  startsAt,
  name,
  details,
  href,
  action,
}: {
  title: string;
  startsAt: string;
  name: string;
  details: string[];
  href: string;
  action: string;
}) {
  return (
    <section
      className="relative grid animate-enter gap-x-10 gap-y-5 overflow-hidden rounded-xl bg-board p-5 text-board-foreground shadow-lift sm:p-7 md:grid-cols-[auto_1fr_auto] md:items-end"
      aria-labelledby="now-title"
    >
      <Heartbeat className="pointer-events-none absolute top-2 right-0 w-96! max-w-full text-board-muted/35" />
      <div>
        <h2 id="now-title" className="font-sans text-sm font-normal text-board-muted">
          {title}
        </h2>
        <p className="mt-1.5 font-heading text-4xl leading-none font-semibold tabular-nums">
          {formatTime(startsAt)}
        </p>
        <p className="mt-1">{formatLongDay(startsAt)}</p>
      </div>
      <div className="min-w-0 border-board-border max-md:border-t max-md:pt-4 md:border-l md:pl-10">
        <p className="font-heading text-2xl font-semibold">{name}</p>
        {details.map((detail) => (
          <p key={detail} className="text-board-muted">
            {detail}
          </p>
        ))}
      </div>
      <Link
        href={href}
        className="group/button relative inline-flex h-10 gap-2 items-center justify-center rounded-md bg-board-foreground px-4.5 text-sm font-semibold text-board transition-[background-color,scale] active:scale-[0.97] outline-none hover:bg-white focus-visible:ring-2 focus-visible:ring-board-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-board"
      >
        {action}
        <ArrowRight
          className="size-4 transition-transform group-hover/button:translate-x-0.5"
          aria-hidden="true"
        />
      </Link>
    </section>
  );
}
