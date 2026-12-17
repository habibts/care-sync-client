import { BadgeCheck, Building2, CalendarCheck, type LucideIcon, Smile } from "lucide-react";
import { CountUp } from "@/components/shared/count-up";
import { Reveal } from "@/components/shared/reveal";
import { trustMetrics } from "@/data/sample-data";

// One icon per metric, in the same order as trustMetrics.
const metricIcons: LucideIcon[] = [CalendarCheck, Smile, BadgeCheck, Building2];

/**
 * Dynamic Section 3 (part 1): platform numbers in a gradient band.
 * Uses sample data for now; later this reads GET /api/analytics/public.
 */
export function TrustMetrics() {
  return (
    <section className="py-10" aria-label="CareSync in numbers">
      <div className="container-page">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-brand-gradient px-6 py-10 text-primary-foreground shadow-xl shadow-primary/20 sm:px-10">
            {/* Soft decorative circles */}
            <span
              className="absolute -top-20 -right-16 size-64 rounded-full bg-white/10 blur-2xl"
              aria-hidden="true"
            />
            <span
              className="absolute -bottom-24 -left-10 size-56 rounded-full bg-white/10 blur-2xl"
              aria-hidden="true"
            />

            <dl className="relative grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4 lg:divide-x lg:divide-white/20">
              {trustMetrics.map((metric, index) => {
                const Icon = metricIcons[index] ?? BadgeCheck;
                return (
                  <div key={metric.label} className="flex flex-col items-center text-center lg:px-4">
                    <Icon className="size-6 opacity-80" aria-hidden="true" />
                    {/* dd before dt visually, but dt stays first in the markup for screen readers */}
                    <dt className="order-last mt-1 text-sm font-medium">{metric.label}</dt>
                    <dd className="mt-3 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
                      <CountUp value={metric.value} />
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
