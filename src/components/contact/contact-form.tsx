"use client";

import { useState } from "react";
import { MessageSquare, Send, Ticket } from "lucide-react";
import { toast } from "sonner";
import { ChoiceCards } from "@/components/shared/choice-cards";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useFormFields } from "@/hooks/use-form-fields";
import { isEmail } from "@/lib/validation";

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
  const { fields, setField, showErrors, clearErrors, bind, controlProps, fieldProps } =
    useFormFields("contact", emptyForm);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!showErrors(validate(fields, type))) return;

    // TODO (server step): POST /api/contact or /api/tickets, then show a confirmation
    // and clear the form. Until then we say so instead of pretending it was sent.
    toast.info("Your details look good, but messages can't be sent yet.", {
      description: "Sending will work once the CareSync server is connected.",
    });
  }

  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8"
      aria-labelledby="form-title"
    >
      <h2 id="form-title" className="text-2xl font-bold">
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
        }}
        className="mt-5"
      />

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <FormField {...fieldProps("name")} label="Name">
          <Input {...bind("name")} autoComplete="name" className="h-11" />
        </FormField>
        <FormField {...fieldProps("email")} label="Email">
          <Input {...bind("email")} type="email" autoComplete="email" className="h-11" />
        </FormField>

        {type === "ticket" && (
          <>
            <FormField {...fieldProps("category")} label="Category">
              <Select
                value={fields.category}
                onValueChange={(value) => setField("category", value)}
              >
                <SelectTrigger
                  {...controlProps("category")}
                  className="h-11! w-full"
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
            </FormField>
            <FormField {...fieldProps("appointmentId")} label="Appointment ID" optional>
              <Input {...bind("appointmentId")} autoComplete="off" className="h-11" />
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

      <Button type="submit" size="lg" className="mt-5 w-full sm:w-auto">
        <Send aria-hidden="true" /> {type === "ticket" ? "Submit ticket" : "Send message"}
      </Button>
    </form>
  );
}
