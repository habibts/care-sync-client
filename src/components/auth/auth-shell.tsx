import { CalendarCheck, FileText, ReceiptText } from "lucide-react";

const benefits = [
  { icon: CalendarCheck, text: "Book times that belong only to you" },
  { icon: FileText, text: "Find your prescriptions and visit notes" },
  { icon: ReceiptText, text: "Download receipts for every payment" },
];

/** Shared layout for Login and Register: the form on the left, a brand panel on wide screens. */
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
    <div className="container-page grid gap-12 py-10 sm:py-14 lg:grid-cols-[1fr_1fr] lg:items-start">
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-2 text-muted-foreground">{description}</p>
        <div className="mt-7">{children}</div>
      </div>

      <aside
        aria-label="Why have a CareSync account"
        className="sticky top-24 hidden min-h-120 flex-col justify-end rounded-3xl bg-brand-gradient p-10 text-primary-foreground lg:flex"
      >
        <p className="font-heading text-3xl leading-tight font-bold text-balance">
          Your care, all in one place
        </p>
        <ul className="mt-7 space-y-4">
          {benefits.map((benefit) => (
            <li key={benefit.text} className="flex items-center gap-3">
              <benefit.icon className="size-5 shrink-0" aria-hidden="true" />
              {benefit.text}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
