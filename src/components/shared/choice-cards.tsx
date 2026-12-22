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
  options: readonly { value: T; label: string }[];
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
            "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md border px-3.5 py-2 text-sm font-medium transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background",
            value === option.value
              ? "border-primary bg-secondary/60 text-foreground"
              : "border-input text-muted-foreground hover:border-foreground/50 hover:text-foreground",
          )}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="size-4 shrink-0 accent-primary outline-none"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
