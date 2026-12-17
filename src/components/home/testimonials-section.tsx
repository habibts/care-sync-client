"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { testimonials } from "@/data/sample-data";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Testimonial } from "@/types";

/**
 * Dynamic Section 3 (part 2): patient reviews in a slider.
 * Uses sample data for now; later this reads GET /api/reviews/featured
 * (approved reviews from completed appointments only).
 * Shows 1 card on mobile, 2 on tablet and 3 on desktop; it doesn't auto-play,
 * so people can read at their own pace.
 */
export function TestimonialsSection() {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [snapCount, setSnapCount] = useState(0);

  // Keep the dots in sync with the slider (also after a resize changes the cards per view).
  useEffect(() => {
    if (!api) return;
    const update = () => {
      setSnapCount(api.scrollSnapList().length);
      setSelected(api.selectedScrollSnap());
    };
    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => {
      api.off("select", update);
      api.off("reInit", update);
    };
  }, [api]);

  return (
    <section className="py-20" aria-labelledby="testimonials-title">
      <div className="container-page">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Patient stories"
            title={<span id="testimonials-title">Trusted by families across Bangladesh</span>}
            description="Reviews come only from patients who completed a consultation, so every rating reflects a real visit."
          />
          <div className="flex shrink-0 gap-2">
            <Button
              variant="outline"
              size="icon-lg"
              className="rounded-full"
              onClick={() => api?.scrollPrev()}
              aria-label="Previous reviews"
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size="icon-lg"
              className="rounded-full"
              onClick={() => api?.scrollNext()}
              aria-label="Next reviews"
            >
              <ChevronRight />
            </Button>
          </div>
        </div>

        <Reveal className="mt-10">
          <Carousel
            setApi={setApi}
            opts={{ align: "start", loop: true }}
            aria-label="Patient reviews"
          >
            {/* py-2 leaves room for the card shadows inside the clipped slider */}
            <CarouselContent className="py-2">
              {testimonials.map((testimonial) => (
                <CarouselItem key={testimonial._id} className="md:basis-1/2 lg:basis-1/3">
                  <TestimonialCard testimonial={testimonial} />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          {/* Dots: one per scroll position */}
          {snapCount > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              {Array.from({ length: snapCount }, (_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => api?.scrollTo(index)}
                  aria-label={`Go to review ${index + 1}`}
                  aria-current={index === selected ? "true" : undefined}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300",
                    index === selected
                      ? "w-6 bg-primary"
                      : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50",
                  )}
                />
              ))}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <figure className="flex h-full flex-col rounded-2xl border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex gap-0.5" role="img" aria-label={`Rated ${testimonial.rating} out of 5`}>
          {Array.from({ length: 5 }, (_, index) => (
            <Star
              key={index}
              className={cn(
                "size-4",
                index < testimonial.rating
                  ? "fill-warning text-warning"
                  : "fill-muted text-muted-foreground/30",
              )}
              aria-hidden="true"
            />
          ))}
        </div>
        <Quote className="size-8 text-primary/20" aria-hidden="true" />
      </div>

      <blockquote className="mt-4 text-[0.95rem] leading-relaxed text-foreground/90">
        “{testimonial.comment}”
      </blockquote>

      {/* Footer pushed to the bottom so all cards line up */}
      <figcaption className="mt-auto flex items-center gap-3 border-t pt-5">
        <Avatar className="size-11">
          <AvatarFallback className="bg-secondary font-semibold text-secondary-foreground">
            {getInitials(testimonial.patientName)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="font-semibold">{testimonial.patientName}</p>
          <p className="truncate text-sm text-muted-foreground">{testimonial.location}</p>
          <p className="mt-0.5 truncate text-xs font-medium text-primary">
            Consulted {testimonial.doctorName} · {testimonial.department}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}
