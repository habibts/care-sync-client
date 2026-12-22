"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Stars } from "@/components/shared/rating";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { testimonials } from "@/data/sample-data";

/**
 * Patient reviews, one at a time.
 * It doesn't play by itself, so people can read at their own pace.
 */
export function TestimonialSlider() {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);

  // Keep the counter in sync with the slider, also when it's swiped.
  useEffect(() => {
    if (!api) return;
    const update = () => setSelected(api.selectedScrollSnap());
    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => {
      api.off("select", update);
      api.off("reInit", update);
    };
  }, [api]);

  return (
    <div className="surface flex h-full flex-col p-6 sm:p-9">
      <Carousel setApi={setApi} opts={{ align: "start", loop: true }} aria-label="Patient reviews">
        <CarouselContent>
          {testimonials.map((testimonial) => (
            <CarouselItem key={testimonial._id}>
              <figure className="flex h-full flex-col">
                <Stars rating={testimonial.rating} />
                <blockquote className="mt-4 max-w-2xl font-heading text-xl leading-normal text-pretty sm:text-2xl sm:leading-[1.45]">
                  “{testimonial.comment}”
                </blockquote>
                <figcaption className="mt-6 text-sm">
                  <span className="font-semibold">{testimonial.patientName}</span>,{" "}
                  {testimonial.location}
                  <span className="block text-muted-foreground">
                    Saw {testimonial.doctorName}, {testimonial.department}
                  </span>
                </figcaption>
              </figure>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      <div className="mt-auto flex items-center gap-3 pt-8">
        <Button
          variant="outline"
          size="icon-lg"
          onClick={() => api?.scrollPrev()}
          aria-label="Previous review"
        >
          <ArrowLeft aria-hidden="true" />
        </Button>
        <Button
          variant="outline"
          size="icon-lg"
          onClick={() => api?.scrollNext()}
          aria-label="Next review"
        >
          <ArrowRight aria-hidden="true" />
        </Button>
        <p className="ml-1 text-sm text-muted-foreground tabular-nums" aria-live="polite">
          <span className="sr-only">Review </span>
          {selected + 1} of {testimonials.length}
        </p>
      </div>
    </div>
  );
}
