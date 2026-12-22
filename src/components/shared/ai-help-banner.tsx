import Link from "next/link";
import { ArrowRight, MessageCircleHeart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Points patients who don't know which department they need to the AI assistant. */
export function AiHelpBanner({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "group surface flex flex-col items-start gap-4 border-primary/25 bg-secondary/60 p-5 sm:flex-row sm:items-center sm:p-6",
        className,
      )}
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-6">
        <MessageCircleHeart className="size-6" aria-hidden="true" />
      </span>
      <div className="max-w-xl flex-1">
        <p className="font-heading text-lg font-semibold">Not sure which department you need?</p>
        <p className="text-sm text-pretty text-muted-foreground">
          Describe your symptoms to the AI Health Assistant and it will suggest one.
        </p>
      </div>
      <Button size="lg" className="shrink-0 sm:ml-auto" asChild>
        <Link href="/ai-assistant">
          Ask the AI Assistant
          <ArrowRight
            className="transition-transform group-hover/button:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </Button>
    </div>
  );
}
