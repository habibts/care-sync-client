"use client";

import { useRef, useState } from "react";
import { MessageSquare, Send, Ticket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type FormType = "message" | "ticket";

const formTypes = [
  { value: "message", label: "Send a message", icon: MessageSquare },
  { value: "ticket", label: "Open a support ticket", icon: Ticket },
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
type FieldName = keyof Fields;
type Errors = Partial<Record<FieldName, string>>;

/** Returns one message per field that needs fixing. An empty object means the form is valid. */
function validate(fields: Fields, type: FormType): Errors {
  const errors: Errors = {};
  if (fields.name.trim().length < 2) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email.trim()))
    errors.email = "Enter a valid email, like name@example.com.";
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
  const formRef = useRef<HTMLFormElement>(null);
  const [type, setType] = useState<FormType>("message");
  const [fields, setFields] = useState<Fields>(emptyForm);
  const [errors, setErrors] = useState<Errors>({});

  function setField(name: FieldName, value: string) {
    setFields((current) => ({ ...current, [name]: value }));
    // Remove the error as soon as the person starts fixing the field.
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const found = validate(fields, type);
    setErrors(found);

    // Object keys keep the order they were added, which is the order on screen.
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`#contact-${firstInvalid}`)?.focus();
      return;
    }

    // TODO (server step): POST /api/contact or /api/tickets, then show a confirmation
    // and clear the form. Until then we say so instead of pretending it was sent.
    toast.info("Your details look good, but messages can't be sent yet.", {
      description: "Sending will work once the CareSync server is connected.",
    });
  }

  /** Shared props that link an input to its value, error and error text. */
  const bind = (name: FieldName) => ({
    id: `contact-${name}`,
    name,
    value: fields[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setField(name, event.target.value),
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
  });

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8"
      aria-labelledby="form-title"
    >
      <h2 id="form-title" className="text-2xl font-bold">
        How can we help?
      </h2>

      <fieldset className="mt-5 grid gap-2 sm:grid-cols-2">
        <legend className="sr-only">What would you like to do?</legend>
        {formTypes.map((option) => (
          <label
            key={option.value}
            className={cn(
              "flex cursor-pointer items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              type === option.value
                ? "border-primary bg-secondary text-secondary-foreground"
                : "text-muted-foreground hover:border-primary/40 hover:text-foreground",
            )}
          >
            <input
              type="radio"
              name="type"
              value={option.value}
              checked={type === option.value}
              onChange={() => {
                setType(option.value);
                setErrors({});
              }}
              className="sr-only"
            />
            <option.icon className="size-4.5 shrink-0" aria-hidden="true" />
            {option.label}
          </label>
        ))}
      </fieldset>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field name="name" label="Name" error={errors.name}>
          <Input {...bind("name")} autoComplete="name" className="h-11" />
        </Field>
        <Field name="email" label="Email" error={errors.email}>
          <Input {...bind("email")} type="email" autoComplete="email" className="h-11" />
        </Field>

        {type === "ticket" && (
          <>
            <Field name="category" label="Category" error={errors.category}>
              <Select
                value={fields.category}
                onValueChange={(value) => setField("category", value)}
              >
                <SelectTrigger
                  id="contact-category"
                  className="h-11! w-full"
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? "contact-category-error" : undefined}
                >
                  <SelectValue placeholder="Choose a category" />
                </SelectTrigger>
                <SelectContent>
                  {ticketCategories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field name="appointmentId" label="Appointment ID" optional>
              <Input {...bind("appointmentId")} autoComplete="off" className="h-11" />
            </Field>
          </>
        )}

        <Field name="subject" label="Subject" error={errors.subject} className="sm:col-span-2">
          <Input {...bind("subject")} maxLength={120} className="h-11" />
        </Field>
        <Field name="message" label="Message" error={errors.message} className="sm:col-span-2">
          <Textarea {...bind("message")} maxLength={MESSAGE_LIMIT} className="min-h-36" />
          <p className="text-right text-xs text-muted-foreground tabular-nums">
            {fields.message.length} / {MESSAGE_LIMIT}
          </p>
        </Field>
      </div>

      <Button type="submit" size="lg" className="mt-5 w-full sm:w-auto">
        <Send aria-hidden="true" /> {type === "ticket" ? "Submit ticket" : "Send message"}
      </Button>
    </form>
  );
}

/** Label, input and error text for one field. */
function Field({
  name,
  label,
  error,
  optional,
  className,
  children,
}: {
  name: FieldName;
  label: string;
  error?: string;
  optional?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("grid content-start gap-2", className)}>
      <Label htmlFor={`contact-${name}`}>
        {label}
        {optional && <span className="font-normal text-muted-foreground">(optional)</span>}
      </Label>
      {children}
      {error && (
        <p id={`contact-${name}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
