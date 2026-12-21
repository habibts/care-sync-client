import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** A pair of large radio buttons, e.g. "Patient" or "Doctor". */
export function ChoiceCards<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  className,
}: {
  legend: string;
  name: string;
  options: readonly { value: T; label: string; icon: LucideIcon }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <fieldset className={cn("grid gap-2 sm:grid-cols-2", className)}>
      <legend className="sr-only">{legend}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            "flex cursor-pointer items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
            value === option.value
              ? "border-primary bg-secondary text-secondary-foreground"
              : "text-muted-foreground hover:border-primary/40 hover:text-foreground",
          )}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          <option.icon className="size-4.5 shrink-0" aria-hidden="true" />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
