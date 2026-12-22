import type { Metadata } from "next";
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
    <div className="container-page grid gap-x-10 gap-y-8 pt-8 sm:pt-12 lg:grid-cols-[1fr_1.7fr] lg:grid-rows-[auto_1fr]">
      <div>
        <h1 className="text-3xl sm:text-4xl">Not sure which doctor you need?</h1>
        <p className="mt-3 text-lg text-pretty text-muted-foreground">
          Describe what you&apos;re feeling and the AI Health Assistant will suggest a department
          and doctors who can help.
        </p>
      </div>

      <div className="min-w-0 animate-enter [animation-delay:100ms] lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <Chat />
      </div>

      <aside aria-label="About the assistant">
        <p className="rounded-xl border border-destructive/25 bg-destructive/8 px-5 py-4 text-pretty">
          <strong className="font-semibold text-destructive">In an emergency, don&apos;t use the chat.</strong>{" "}
          Call{" "}
          <a
            href={`tel:${siteConfig.emergencyPhone}`}
            className="font-semibold text-destructive underline underline-offset-4"
          >
            {siteConfig.emergencyPhone}
          </a>{" "}
          or go to the nearest hospital.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <NoteList title="What it can do" items={canDo} />
          <NoteList title="What it can't do" items={cannotDo} />
        </div>
      </aside>
    </div>
  );
}

function NoteList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="surface p-5">
      <h2 className="text-lg">{title}</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground marker:text-primary">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
