import {
  Baby,
  Bone,
  Brain,
  HeartPulse,
  type LucideIcon,
  ScanFace,
  Stethoscope,
} from "lucide-react";
import { cn } from "@/lib/utils";

/** Each department has one icon and one color (a hue from 0 to 360), used across the whole site. */
const styles: Record<string, { icon: LucideIcon; hue: number }> = {
  cardiology: { icon: HeartPulse, hue: 18 },
  neurology: { icon: Brain, hue: 295 },
  pediatrics: { icon: Baby, hue: 72 },
  dermatology: { icon: ScanFace, hue: 350 },
  orthopedics: { icon: Bone, hue: 250 },
  "general-medicine": { icon: Stethoscope, hue: 160 },
};
const fallback = { icon: Stethoscope, hue: 200 };

/** Sets the color for `.tint` elements inside: style={departmentHue(slug)} */
export function departmentHue(slug: string) {
  return { "--hue": (styles[slug] ?? fallback).hue } as React.CSSProperties;
}

export function DepartmentIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = (styles[slug] ?? fallback).icon;
  return <Icon className={className} aria-hidden="true" />;
}

/** The icon on a square of the department's color. It gets stronger when its card is hovered. */
export function DepartmentTile({ slug, className }: { slug: string; className?: string }) {
  return (
    <span
      style={departmentHue(slug)}
      className={cn(
        "tint tint-solid grid size-12 shrink-0 place-items-center rounded-lg transition-colors duration-300",
        className,
      )}
    >
      <DepartmentIcon
        slug={slug}
        className="size-6 transition-transform duration-300 group-hover:scale-115 group-hover:-rotate-6"
      />
    </span>
  );
}
