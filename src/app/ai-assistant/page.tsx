import type { Metadata } from "next";
import { Check, Siren, X } from "lucide-react";
import { Chat } from "@/components/assistant/chat";
import { siteConfig } from "@/lib/constants";

export const metadata: Metadata = {
  title: "AI Health Assistant",
  description:
    "Describe your symptoms and get a suggested department and specialists on CareSync. Guidance only, not a medical diagnosis.",
};

const canDo = [
  "Suggest which department to see",
  "Show doctors in that department",
  "Tell you which signs need urgent care",
];
const cannotDo = ["Diagnose an illness", "Prescribe or change medicine", "Replace a doctor's advice"];

export default function AiAssistantPage() {
  return (
    // Mobile order: title, chat, notes. Desktop: title and notes on the left, chat on the right.
    <div className="container-page grid gap-x-12 gap-y-6 py-8 lg:grid-cols-[1fr_1.7fr] lg:grid-rows-[auto_1fr] lg:py-10">
      <div>
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">
          AI Health Assistant
        </p>
        <h1 className="mt-3 text-3xl font-bold text-balance sm:text-4xl">
          Not sure which doctor you need?
        </h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          Describe what you&apos;re feeling and get a suggested department and specialists.
        </p>
      </div>

      <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <Chat />
      </div>

      <aside className="space-y-6 text-sm" aria-label="About the assistant">
        <div className="grid gap-6 border-t pt-6 sm:grid-cols-2 lg:grid-cols-1">
          <div>
            <h2 className="text-base font-semibold">What it can do</h2>
            <ul className="mt-3 space-y-2">
              {canDo.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-base font-semibold">What it can&apos;t do</h2>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              {cannotDo.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <X className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="flex gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 p-4 leading-relaxed">
          <Siren className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
          <span>
            In an emergency, don&apos;t use the chat. Call{" "}
            <a
              href={`tel:${siteConfig.emergencyPhone}`}
              className="font-semibold text-destructive hover:underline"
            >
              {siteConfig.emergencyPhone}
            </a>{" "}
            or go to the nearest hospital.
          </span>
        </p>
      </aside>
    </div>
  );
}
