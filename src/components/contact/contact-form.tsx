"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ChoiceCards } from "@/components/shared/choice-cards";
import { FormField } from "@/components/shared/form-field";
import { OptionSelect } from "@/components/shared/option-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useFormFields } from "@/hooks/use-form-fields";
import { postPublic } from "@/lib/public-api";
import { isEmail } from "@/lib/validation";

type FormType = "message" | "ticket";

const formTypes = [
  { value: "message", label: "Send a message" },
  { value: "ticket", label: "Open a support ticket" },
] as const;

const ticketCategories = [
  { value: "booking", label: "Booking or rescheduling" },
  { value: "payment", label: "Payment or receipt" },
  { value: "online-visit", label: "Online consultation" },
  { value: "account", label: "Account or login" },
  { value: "other", label: "Something else" },
];

const MESSAGE_LIMIT = 1000;

const emptyForm = {
  name: "",
  email: "",
  category: "",
  appointmentId: "",
  subject: "",
  message: "",
};

type Fields = typeof emptyForm;
type Errors = Partial<Record<keyof Fields, string>>;

/** Returns one message per field that needs fixing. An empty object means the form is valid. */
function validate(fields: Fields, type: FormType): Errors {
  const errors: Errors = {};
  if (fields.name.trim().length < 2) errors.name = "Enter your name.";
  if (!isEmail(fields.email)) errors.email = "Enter a valid email, like name@example.com.";
  if (type === "ticket" && !fields.category) errors.category = "Choose what the ticket is about.";
  if (fields.subject.trim().length < 3) errors.subject = "Enter a short subject.";
  if (fields.message.trim().length < 20)
    errors.message = "Tell us a little more (at least 20 characters).";
  return errors;
}

/**
 * One form for general messages and support tickets.
 * A ticket also asks for a category and, if there is one, the appointment ID.
 */
export function ContactForm() {
  const [type, setType] = useState<FormType>("message");
  const [isSending, startSending] = useTransition();
  const [problem, setProblem] = useState<string>(); // what the server said
  const [sent, setSent] = useState<{ type: FormType; reference: string }>();
  const sentRef = useRef<HTMLHeadingElement>(null);
  const { fields, setField, showErrors, clearErrors, reset, bind, controlProps, fieldProps } =
    useFormFields("contact", emptyForm);

  // The form is gone after sending, so screen readers continue at the confirmation
  useEffect(() => {
    if (sent) sentRef.current?.focus();
  }, [sent]);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setProblem(undefined);
    if (!showErrors(validate(fields, type))) return;

    startSending(async () => {
      const { category, appointmentId, ...common } = fields;
      const result = await postPublic<{ reference: string }>("/contact", {
        type,
        ...common,
        email: common.email.trim(),
        ...(type === "ticket" && { category, appointmentId: appointmentId.trim() || undefined }),
      });
      if (!result.ok) return setProblem(result.message);
      reset();
      setSent({ type, reference: result.data.reference });
    });
  }

  if (sent) {
    return (
      <div className="animate-enter">
        <h2 ref={sentRef} tabIndex={-1} className="text-2xl outline-none">
          {sent.type === "ticket" ? "Your ticket is open" : "Your message is sent"}
        </h2>
        <p className="mt-3">
          Your reference number is{" "}
          <strong className="font-semibold tabular-nums">{sent.reference}</strong>.
        </p>
        <p className="mt-1 text-muted-foreground">
          Keep it, and mention it if you call or write to us about this again.
        </p>
        <Button variant="outline" size="lg" className="mt-6" onClick={() => setSent(undefined)}>
          Send another
        </Button>
      </div>
    );
  }

  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="form-title"
    >
      <h2 id="form-title" className="text-2xl">
        How can we help?
      </h2>

      <ChoiceCards
        legend="What would you like to do?"
        name="type"
        options={formTypes}
        value={type}
        onChange={(value) => {
          setType(value);
          clearErrors();
          setProblem(undefined);
        }}
        className="mt-5"
      />

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <FormField {...fieldProps("name")} label="Name">
          <Input {...bind("name")} maxLength={80} autoComplete="name" className="h-11" />
        </FormField>
        <FormField {...fieldProps("email")} label="Email">
          <Input {...bind("email")} type="email" maxLength={120} autoComplete="email" className="h-11" />
        </FormField>

        {type === "ticket" && (
          <>
            <FormField {...fieldProps("category")} label="Category">
              <OptionSelect
                {...controlProps("category")}
                options={ticketCategories}
                value={fields.category}
                onChange={(value) => setField("category", value)}
              />
            </FormField>
            <FormField {...fieldProps("appointmentId")} label="Appointment ID" optional>
              <Input {...bind("appointmentId")} maxLength={40} autoComplete="off" className="h-11" />
            </FormField>
          </>
        )}

        <FormField {...fieldProps("subject")} label="Subject" className="sm:col-span-2">
          <Input {...bind("subject")} maxLength={120} className="h-11" />
        </FormField>
        <FormField {...fieldProps("message")} label="Message" className="sm:col-span-2">
          <Textarea {...bind("message")} maxLength={MESSAGE_LIMIT} className="min-h-36" />
          <p className="text-right text-xs text-muted-foreground tabular-nums">
            {fields.message.length} / {MESSAGE_LIMIT}
          </p>
        </FormField>
      </div>

      {problem && (
        <p role="alert" className="mt-6 text-sm text-destructive">
          {problem}
        </p>
      )}
      <Button type="submit" size="lg" disabled={isSending} className="mt-6 w-full sm:w-auto">
        {isSending ? "Sending…" : type === "ticket" ? "Submit ticket" : "Send message"}
      </Button>
    </form>
  );
}
