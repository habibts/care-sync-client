"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { startPageProgress } from "@/components/layout/page-progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Department } from "@/types";

const ALL = "all"; // Radix Select doesn't allow an empty value, so "all" means no filter

/**
 * Quick specialist lookup by specialty and city.
 * Sends the user to /doctors with the choices as URL filters, e.g.
 * /doctors?department=cardiology&city=Dhaka (the All Doctors page reads these).
 */
export function HeroSearch({
  departments,
  department,
  onDepartmentChange,
  city,
  onCityChange,
  cities,
}: {
  departments: Department[];
  /** A department slug, or "" for all of them. */
  department: string;
  onDepartmentChange: (slug: string) => void;
  city: string;
  onCityChange: (city: string) => void;
  cities: string[];
}) {
  const router = useRouter();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (department) params.set("department", department);
    if (city.trim()) params.set("city", city.trim());
    const query = params.toString();
    const results = query ? `/doctors?${query}` : "/doctors";
    startPageProgress(results);
    router.push(results);
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Find a specialist"
      className="surface grid gap-4 p-5 shadow-lift sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-6"
    >
      <div className="grid gap-2">
        <Label htmlFor="hero-specialty">Specialty</Label>
        <Select
          value={department || ALL}
          onValueChange={(value) => onDepartmentChange(value === ALL ? "" : value)}
        >
          <SelectTrigger id="hero-specialty" className="h-12! w-full text-base">
            {/* Label passed in so it shows before the page finishes loading */}
            <SelectValue>
              {departments.find((dep) => dep.slug === department)?.name ?? "All specialties"}
            </SelectValue>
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

      <div className="grid gap-2">
        <Label htmlFor="hero-city">City</Label>
        <Input
          id="hero-city"
          value={city}
          onChange={(event) => onCityChange(event.target.value)}
          placeholder="Any city"
          list="hero-cities"
          autoComplete="off"
          className="h-12 md:text-base"
        />
        <datalist id="hero-cities">
          {cities.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </div>

      <Button type="submit" className="h-12 px-8 text-base">
        <Search className="size-5" aria-hidden="true" /> Search
      </Button>
    </form>
  );
}
