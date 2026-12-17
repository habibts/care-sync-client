import {
  Baby,
  Bone,
  Brain,
  Ear,
  Eye,
  HeartPulse,
  type LucideIcon,
  ScanFace,
  Stethoscope,
} from "lucide-react";

/**
 * Departments store their icon as a name (e.g. "HeartPulse") in the database.
 * This maps that name to the real icon. Only the icons listed here are bundled;
 * an unknown name falls back to a stethoscope.
 */
const iconMap: Record<string, LucideIcon> = {
  Baby,
  Bone,
  Brain,
  Ear,
  Eye,
  HeartPulse,
  ScanFace,
  Stethoscope,
};

export function DepartmentIcon({ name, className }: { name: string; className?: string }) {
  const Icon = iconMap[name] ?? Stethoscope;
  return <Icon className={className} aria-hidden="true" />;
}
