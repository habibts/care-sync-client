"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MapPin, Search, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { departments } from "@/data/sample-data";

const ALL = "all"; // Radix Select doesn't allow an empty value, so "all" means no filter

const popularSearches = [
  { label: "Cardiology", query: "department=cardiology" },
  { label: "Pediatrics", query: "department=pediatrics" },
  { label: "Dermatology", query: "department=dermatology" },
  { label: "Doctors in Dhaka", query: "city=Dhaka" },
];

/**
 * Quick specialist lookup by specialty and city.
 * Sends the user to /doctors with the choices as URL filters, e.g.
 * /doctors?department=cardiology&city=Dhaka (the All Doctors page reads these).
 */
export function HeroSearch() {
  const router = useRouter();
  const [department, setDepartment] = useState(ALL);
  const [city, setCity] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (department !== ALL) params.set("department", department);
    if (city.trim()) params.set("city", city.trim());
    const query = params.toString();
    router.push(query ? `/doctors?${query}` : "/doctors");
  }

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Find a specialist"
        className="flex flex-col gap-2 rounded-2xl border bg-card p-2 shadow-lg shadow-primary/5 sm:flex-row sm:items-center"
      >
        <div className="flex flex-1 items-center gap-2 px-2">
          <Stethoscope className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <Select value={department} onValueChange={setDepartment}>
            <SelectTrigger
              aria-label="Specialty"
              className="h-11 w-full border-0 bg-transparent px-1 shadow-none focus-visible:ring-0 dark:bg-transparent"
            >
              <SelectValue placeholder="All specialties" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All specialties</SelectItem>
              {departments.map((dep) => (
                <SelectItem key={dep.slug} value={dep.slug}>
                  {dep.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="hidden h-8 w-px bg-border sm:block" aria-hidden="true" />

        <div className="flex flex-1 items-center gap-2 border-t px-2 pt-2 sm:border-t-0 sm:pt-0">
          <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <Input
            value={city}
            onChange={(event) => setCity(event.target.value)}
            placeholder="City, e.g. Dhaka"
            aria-label="City"
            className="h-11 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
        </div>

        <Button type="submit" size="lg" className="h-11 rounded-xl px-6">
          <Search /> Search
        </Button>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground">Popular:</span>
        {popularSearches.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => router.push(`/doctors?${item.query}`)}
            className="rounded-full border bg-card px-3 py-1 text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
