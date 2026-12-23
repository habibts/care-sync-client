"use client";

import { useState } from "react";
import { Heartbeat } from "@/components/shared/heartbeat";
import type { Department, DoctorSummary } from "@/types";
import { DepartmentMosaic } from "./department-mosaic";
import { HeroSearch } from "./hero-search";
import { OpenTimes } from "./open-times";

/**
 * Headline and department picker on dark teal, the search bar on its lower edge,
 * and the next open times below it. Choosing a specialty (in the picker or the form)
 * or typing a city also narrows the open times, so people see real openings before
 * they search. `doctors` are sorted by earliest open time.
 */
export function Hero({
  doctors,
  departments,
}: {
  doctors: DoctorSummary[];
  departments: Department[];
}) {
  const [department, setDepartment] = useState("");
  const [city, setCity] = useState("");

  const cities = [...new Set(departments.flatMap((d) => d.cities))].sort();
  const typedCity = city.trim().toLowerCase();
  const matches = doctors.filter(
    (doctor) =>
      (!department || doctor.department.slug === department) &&
      doctor.city.toLowerCase().startsWith(typedCity),
  );

  return (
    <section>
      {/* -mt-px closes the hairline some screens show between the navbar and this */}
      <div className="-mt-px bg-board text-board-foreground">
        <div className="container-page grid items-center gap-x-16 gap-y-9 pt-8 pb-28 sm:pt-12 lg:grid-cols-[1fr_auto] lg:pt-14 lg:pb-32">
          <div>
            <h1 className="max-w-2xl animate-enter text-4xl sm:text-5xl xl:text-6xl">
              See a specialist at a time you choose
            </h1>
            <p className="mt-5 max-w-xl animate-enter text-lg text-pretty text-board-muted [animation-delay:80ms]">
              Compare verified doctors in Dhaka, Chattogram, Sylhet and other cities by fee, rating
              and open times. Then visit the clinic, or talk by video.
            </p>
            <Heartbeat className="mt-7 hidden max-w-xl text-board-muted/60 lg:block" />
          </div>
          <DepartmentMosaic
            departments={departments}
            doctors={doctors}
            selected={department}
            onSelect={setDepartment}
          />
        </div>
      </div>

      <div className="relative container-page -mt-18">
        <div className="animate-enter [animation-delay:240ms]">
          <HeroSearch
            departments={departments}
            department={department}
            onDepartmentChange={setDepartment}
            city={city}
            onCityChange={setCity}
            cities={cities}
          />
        </div>
        <OpenTimes
          doctors={matches}
          departmentName={departments.find((d) => d.slug === department)?.name}
        />
      </div>
    </section>
  );
}
