import { DepartmentIcon, departmentHue } from "@/components/shared/department-icon";
import { DoctorPhoto } from "@/components/shared/doctor-photo";
import { cn } from "@/lib/utils";
import type { Department, DoctorSummary } from "@/types";

const tile = "size-full rounded-lg sm:rounded-xl";

/**
 * A checkerboard of doctors and their departments. The colored tiles are buttons:
 * they choose a specialty for the search, and the other departments fade back.
 */
export function DepartmentMosaic({
  departments,
  doctors,
  selected,
  onSelect,
}: {
  departments: Department[];
  doctors: DoctorSummary[];
  /** A department slug, or "" for all of them. */
  selected: string;
  onSelect: (slug: string) => void;
}) {
  return (
    <ul
      aria-label="Choose a specialty"
      className="grid grid-cols-3 gap-2 sm:max-w-lg sm:gap-3 lg:w-104 lg:grid-cols-2"
    >
      {/* The pattern is made for six. The search next to it has every department. */}
      {departments.slice(0, 6).map(({ slug, name }, index) => {
        const doctor = doctors.find((d) => d.department.slug === slug);
        const isSelected = selected === slug;
        // Two rows on phones, three on wide screens. Every other row starts with the
        // colored tile, which is what makes the checkerboard.
        const flipOnPhone = index >= 3;
        const flipOnWide = index === 2 || index === 3;

        return (
          <li
            key={slug}
            style={{ ...departmentHue(slug), animationDelay: `${120 + index * 70}ms` }}
            className={cn(
              "flex animate-enter gap-2 transition-opacity duration-300 sm:gap-3 *:aspect-square *:min-w-0 *:flex-1",
              flipOnPhone && "flex-row-reverse",
              flipOnWide ? "lg:flex-row-reverse" : "lg:flex-row",
              selected && !isSelected && "opacity-45 hover:opacity-100 focus-within:opacity-100",
            )}
          >
            <span>
              {doctor && (
                <DoctorPhoto
                  src={doctor.image}
                  alt=""
                  width={96}
                  height={96}
                  className={cn(tile, "object-cover")}
                />
              )}
            </span>
            <button
              type="button"
              aria-pressed={isSelected}
              aria-label={name}
              title={name}
              onClick={() => onSelect(isSelected ? "" : slug)}
              className={cn(
                tile,
                "tint group grid place-items-center transition-[scale,box-shadow] duration-300 outline-none hover:scale-105 focus-visible:ring-2 focus-visible:ring-board-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-board active:scale-95",
                isSelected && "ring-2 ring-board-foreground ring-offset-2 ring-offset-board",
              )}
            >
              <DepartmentIcon
                slug={slug}
                className="size-1/2 transition-transform duration-300 group-hover:scale-110 lg:size-10"
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
