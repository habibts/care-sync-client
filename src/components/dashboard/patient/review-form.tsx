"use client";

import { useTransition } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { sendReview } from "@/app/actions/reviews";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useFormFields } from "@/hooks/use-form-fields";
import { settle } from "@/lib/settle";
import { cn } from "@/lib/utils";

// The API has the same limits
const SHORTEST = 10;
const LONGEST = 500;

const meanings = ["Poor", "Fair", "Good", "Very good", "Excellent"];

/** Stars and a comment for one completed visit. It can be sent once. */
export function ReviewForm({
  appointmentId,
  doctorName,
}: {
  appointmentId: string;
  doctorName: string;
}) {
  const [isSending, startSending] = useTransition();
  const { fields, setField, showErrors, bind, fieldProps } = useFormFields("review", {
    rating: "",
    comment: "",
  });
  const rating = Number(fields.rating);
  const ratingError = fieldProps("rating").error;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const comment = fields.comment.trim();
    const isValid = showErrors({
      ...(!rating && { rating: "Choose from 1 to 5 stars." }),
      ...(comment.length < SHORTEST && {
        comment: `Write a little more (at least ${SHORTEST} characters).`,
      }),
    });
    if (!isValid) return;

    // The page comes back with the finished review in place of this form
    startSending(async () => {
      const result = await settle(sendReview({ appointmentId, rating, comment }));
      if (result.ok) toast.success("Thank you for your review");
      else toast.error("Your review wasn't sent", { description: result.message });
    });
  }

  return (
    <form method="post" onSubmit={handleSubmit} noValidate className="grid max-w-xl gap-5">
      <fieldset aria-describedby={ratingError ? "review-rating-error" : undefined}>
        <legend className="text-sm leading-none font-medium">Your rating</legend>
        <div className="mt-1 -ml-1.5 flex items-center">
          {meanings.map((meaning, index) => {
            const stars = index + 1;
            return (
              <label
                key={meaning}
                className="cursor-pointer rounded-md p-1.5 transition-transform hover:scale-110 has-focus-visible:ring-2 has-focus-visible:ring-ring"
              >
                <input
                  // An error moves the cursor to the first star
                  id={stars === 1 ? "review-rating" : undefined}
                  type="radio"
                  name="rating"
                  value={stars}
                  checked={rating === stars}
                  onChange={() => setField("rating", String(stars))}
                  className="sr-only"
                />
                <Star
                  className={cn(
                    "size-7 transition-colors",
                    stars <= rating ? "fill-warning text-warning" : "text-muted-foreground",
                  )}
                  aria-hidden="true"
                />
                <span className="sr-only">
                  {stars} {stars === 1 ? "star" : "stars"}, {meaning}
                </span>
              </label>
            );
          })}
          {rating > 0 && (
            <span aria-hidden="true" className="ml-2 text-sm font-medium">
              {meanings[rating - 1]}
            </span>
          )}
        </div>
        {ratingError && (
          <p id="review-rating-error" className="mt-1 text-sm text-destructive">
            {ratingError}
          </p>
        )}
      </fieldset>

      <FormField {...fieldProps("comment")} label="Your review">
        <Textarea
          {...bind("comment")}
          maxLength={LONGEST}
          placeholder="What went well? What could be better?"
          className="min-h-28"
        />
        <div className="flex justify-between gap-4 text-xs text-muted-foreground">
          <p>
            Everyone can read it on {doctorName}&apos;s page, with your first name and the first
            letter of your last name.
          </p>
          <p className="shrink-0 tabular-nums">
            {fields.comment.length} / {LONGEST}
          </p>
        </div>
      </FormField>

      <Button type="submit" size="lg" disabled={isSending} className="justify-self-start">
        {isSending ? "Sending…" : "Send review"}
      </Button>
    </form>
  );
}
