import { CountUp } from "@/components/shared/count-up";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { trustMetrics } from "@/data/sample-data";
import { cn } from "@/lib/utils";
import type { FeaturedReview } from "@/types";
import { TestimonialSlider } from "./testimonial-slider";

const metricHues = [200, 160, 295, 72];

/**
 * Dynamic Section 3: patient reviews next to the platform's numbers.
 * The numbers are sample data for now; later they come from GET /api/analytics/public.
 */
export function FeedbackSection({ reviews }: { reviews: FeaturedReview[] }) {
  const hasReviews = reviews.length > 0;
  return (
    <section className="py-16 sm:py-24" aria-labelledby="feedback-title">
      <div className="container-page">
        <SectionHeading id="feedback-title" title={hasReviews ? "What patients say afterwards" : "CareSync in numbers"} />
        <div className={cn("mt-10 grid gap-5 lg:gap-6", hasReviews && "lg:grid-cols-[1.6fr_1fr]")}>
          {hasReviews && (
            <Reveal className="min-w-0">
              <TestimonialSlider reviews={reviews} />
            </Reveal>
          )}

          <dl
            className={cn("grid grid-cols-2 gap-4 lg:gap-5", !hasReviews && "lg:grid-cols-4")}
            aria-label="CareSync in numbers"
          >
            {trustMetrics.map((metric, index) => (
              <Reveal
                key={metric.label}
                delay={index * 90}
                style={{ "--hue": metricHues[index] } as React.CSSProperties}
                className="tint flex flex-col-reverse gap-1 rounded-xl p-5"
              >
                <dt className="text-sm">{metric.label}</dt>
                <dd className="font-heading text-3xl font-semibold">
                  <CountUp value={metric.value} />
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
