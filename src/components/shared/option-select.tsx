"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/** A list to choose one option from, in the size of the other form fields. */
export function OptionSelect({
  options,
  value,
  onChange,
  ...triggerProps
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
} & Omit<React.ComponentProps<typeof SelectTrigger>, "value" | "onChange">) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger {...triggerProps} className="h-11! w-full">
        {/* The label is passed in so it's visible before JavaScript loads */}
        <SelectValue placeholder="Choose one">
          {options.find((option) => option.value === value)?.label}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
