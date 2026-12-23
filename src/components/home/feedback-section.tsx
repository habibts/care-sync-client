import { CountUp } from "@/components/shared/count-up";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { cn } from "@/lib/utils";
import type { FeaturedReview, PublicNumbers } from "@/types";
import { TestimonialSlider } from "./testimonial-slider";

/** Dynamic Section 3: patient reviews next to the platform's numbers. Both come from the API. */
export function FeedbackSection({
  reviews,
  numbers,
}: {
  reviews: FeaturedReview[];
  numbers: PublicNumbers;
}) {
  const hasReviews = reviews.length > 0;
  const { consultations, satisfaction, verifiedDoctors, clinics } = numbers;
  const metrics = [
    { label: "Consultations completed", value: consultations, hue: 200 },
    { label: "Patient satisfaction", value: satisfaction, hue: 160, unit: "%" },
    { label: "Verified specialists", value: verifiedDoctors, hue: 295 },
    { label: "Partner clinics", value: clinics, hue: 72 },
    // A new platform has nothing to count yet, and "0" says less than leaving it out
  ].filter(({ value }) => value);

  if (!hasReviews && metrics.length === 0) return null;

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
            {metrics.map(({ label, value, hue, unit = "" }, index) => (
              <Reveal
                key={label}
                delay={index * 90}
                style={{ "--hue": hue } as React.CSSProperties}
                className={cn(
                  "tint flex flex-col-reverse gap-1 rounded-xl p-5",
                  // The last one of three fills its row
                  hasReviews && "last:odd:col-span-2",
                )}
              >
                <dt className="text-sm">{label}</dt>
                <dd className="font-heading text-3xl font-semibold">
                  <CountUp value={`${value!.toLocaleString("en-US")}${unit}`} />
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
