import Link from "next/link";
import { ArrowRight, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Points patients who don't know which department they need to the AI assistant.
 * Pass a second button as children if the page needs one.
 */
export function AiHelpBanner({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-5 rounded-2xl border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-highlight/15 text-highlight">
          <Bot className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-heading text-lg font-semibold">Not sure which department you need?</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Describe your symptoms to our AI Health Assistant and get a department suggestion in
            seconds.
          </p>
        </div>
      </div>
      <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
        {children}
        <Button size="lg" asChild>
          <Link href="/ai-assistant">
            Ask the AI Assistant <ArrowRight />
          </Link>
        </Button>
      </div>
    </div>
  );
}
