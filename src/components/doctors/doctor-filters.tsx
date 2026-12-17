"use client";

import { useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LoaderCircle, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  type DoctorQuery,
  feeRanges,
  modeOptions,
  ratingOptions,
  sortOptions,
  toQueryString,
} from "@/lib/doctor-query";
import { cn } from "@/lib/utils";

type Option = { value: string; label: string };

type FilterProps = {
  query: DoctorQuery;
  departments: Option[];
  cities: string[];
};

/**
 * Changes one or more filters by replacing the URL.
 * The server page then re-renders with the new results.
 * Any change except paging goes back to page 1.
 */
function useUpdateQuery(query: DoctorQuery) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const update = (changes: Partial<DoctorQuery>) => {
    const next = { ...query, page: 1, ...changes };
    startTransition(() => {
      router.replace(`${pathname}${toQueryString(next)}`, { scroll: false });
    });
  };

  return { update, isPending };
}

/* ------------------------------------------------------------------ */
/* Toolbar: search box, sort menu and (on mobile) the Filters button   */
/* ------------------------------------------------------------------ */

export function DoctorsToolbar({
  query,
  departments,
  cities,
  total,
  activeFilterCount,
}: FilterProps & { total: number; activeFilterCount: number }) {
  const { update, isPending } = useUpdateQuery(query);
  const [text, setText] = useState(query.search);
  const [isTyping, setIsTyping] = useState(false);
  const [prevSearch, setPrevSearch] = useState(query.search);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // If the search changes from outside the box (e.g. "Clear all"), show it in the box,
  // unless the person is still typing.
  if (query.search !== prevSearch) {
    setPrevSearch(query.search);
    if (!isTyping) setText(query.search);
  }

  // Search 350 ms after the last keystroke, so we don't reload on every letter.
  const onSearchChange = (value: string) => {
    setText(value);
    setIsTyping(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setIsTyping(false);
      update({ search: value.trim() });
    }, 350);
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <form
        role="search"
        className="relative flex-1"
        onSubmit={(event) => {
          event.preventDefault();
          clearTimeout(timer.current);
          setIsTyping(false);
          update({ search: text.trim() });
        }}
      >
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={text}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by name, specialty or clinic"
          aria-label="Search doctors"
          className="h-11 pr-9 pl-9"
        />
        {isPending && (
          <LoaderCircle
            className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
            aria-label="Updating results"
          />
        )}
      </form>

      <div className="flex gap-2">
        <Select value={query.sort} onValueChange={(sort) => update({ sort })}>
          <SelectTrigger className="h-11! flex-1 sm:w-52" aria-label="Sort doctors">
            {/* Label passed in so it shows before the page finishes loading */}
            <SelectValue>{sortOptions.find((o) => o.value === query.sort)?.label}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Filters open in a slide-out panel below the lg breakpoint */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="h-11 gap-2 lg:hidden">
              <SlidersHorizontal /> Filters
              {activeFilterCount > 0 && (
                <span className="grid size-5 place-items-center rounded-full bg-primary text-xs text-primary-foreground">
                  {activeFilterCount}
                  <span className="sr-only"> active</span>
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>Results update as you choose.</SheetDescription>
            </SheetHeader>
            <div className="px-4">
              <DoctorFilterPanel query={query} departments={departments} cities={cities} />
            </div>
            <SheetFooter>
              <SheetClose asChild>
                <Button size="lg">
                  Show {total} {total === 1 ? "result" : "results"}
                </Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Filter panel: shown in the sidebar (desktop) and the sheet (mobile) */
/* ------------------------------------------------------------------ */

export function DoctorFilterPanel({ query, departments, cities }: FilterProps) {
  const { update } = useUpdateQuery(query);

  return (
    <div className="space-y-6">
      <FilterGroup label="Department" htmlFor="filter-department">
        <Select
          value={query.department || "all"}
          onValueChange={(value) => update({ department: value === "all" ? "" : value })}
        >
          <SelectTrigger id="filter-department" className="w-full">
            <SelectValue>
              {departments.find((d) => d.value === query.department)?.label ?? "All departments"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All departments</SelectItem>
            {departments.map((department) => (
              <SelectItem key={department.value} value={department.value}>
                {department.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterGroup>

      <FilterGroup label="City" htmlFor="filter-city">
        <Select
          value={query.city || "all"}
          onValueChange={(value) => update({ city: value === "all" ? "" : value })}
        >
          <SelectTrigger id="filter-city" className="w-full">
            <SelectValue>{query.city || "All cities"}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All cities</SelectItem>
            {cities.map((city) => (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterGroup>

      <ChoiceGroup
        label="Consultation type"
        options={modeOptions}
        value={query.mode}
        onChange={(mode) => update({ mode })}
      />
      <ChoiceGroup
        label="Consultation fee"
        options={feeRanges}
        value={query.fee}
        onChange={(fee) => update({ fee })}
      />
      <ChoiceGroup
        label="Patient rating"
        options={ratingOptions}
        value={query.rating}
        onChange={(rating) => update({ rating })}
      />
    </div>
  );
}

function FilterGroup({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={htmlFor} className="text-sm font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}

/** A row of pill buttons where one (or "Any") is selected. */
function ChoiceGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly Option[];
  value: string;
  onChange: (value: string) => void;
}) {
  const choices = [{ value: "", label: "Any" }, ...options];
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2 pt-2">
        {choices.map((choice) => {
          const selected = choice.value === value;
          return (
            <button
              key={choice.value || "any"}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(choice.value)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {choice.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
