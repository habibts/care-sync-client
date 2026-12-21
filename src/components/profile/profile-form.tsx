"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PhotoPicker } from "@/components/profile/photo-picker";
import { FormField } from "@/components/shared/form-field";
import { Badge } from "@/components/ui/badge";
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
import { roleLabels } from "@/lib/constants";
import { isMobileNumber } from "@/lib/validation";
import type { UserProfile } from "@/types";

const genders = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "other", label: "Other" },
];

const cities = [
  "Barishal",
  "Chattogram",
  "Dhaka",
  "Khulna",
  "Mymensingh",
  "Rajshahi",
  "Rangpur",
  "Sylhet",
].map((city) => ({ value: city, label: city }));

const BIO_LIMIT = 300;

const bioHelp = {
  patient: "Anything your doctors should know, such as allergies or long-term conditions.",
  operator: "A short introduction for your patients.",
  admin: "A short note about you.",
};

/** Today's date in Bangladesh as "YYYY-MM-DD", which can be compared as text. */
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

export function ProfileForm({ profile }: { profile: UserProfile }) {
  const saved = {
    name: profile.name,
    phone: profile.phone,
    dateOfBirth: profile.dateOfBirth,
    gender: profile.gender,
    city: profile.city,
    bio: profile.bio,
  };
  const { fields, setField, showErrors, reset, bind, controlProps, fieldProps } = useFormFields(
    "profile",
    saved,
  );
  const savedPhoto = profile.image ?? null;
  const [photoUrl, setPhotoUrl] = useState(savedPhoto);

  const hasChanges =
    photoUrl !== savedPhoto ||
    (Object.keys(saved) as (keyof typeof saved)[]).some((key) => fields[key] !== saved[key]);

  // A chosen file gets a temporary "blob:" address. Free it when it's replaced.
  useEffect(() => {
    return () => {
      if (photoUrl?.startsWith("blob:")) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const isValid = showErrors({
      ...(fields.name.trim().length < 2 && { name: "Enter your full name." }),
      ...(!isMobileNumber(fields.phone) && {
        phone: "Enter a Bangladeshi mobile number, like 01712345678.",
      }),
      ...((fields.dateOfBirth < "1900-01-01" || fields.dateOfBirth > today()) && {
        dateOfBirth: "Enter your real date of birth.",
      }),
    });
    if (!isValid) return;

    // TODO (server step): send a new photo to our server, which uploads it to ImgBB (the ImgBB
    // key must stay on the server), then PATCH /api/users/me with the fields and photo link.
    toast.info("Your changes look good, but they can't be saved yet.", {
      description: "Saving will work once the CareSync server is connected.",
    });
  }

  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      noValidate
      className="grid items-start gap-6 lg:grid-cols-[18rem_1fr]"
    >
      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <PhotoPicker
          name={fields.name.trim() || profile.name}
          photoUrl={photoUrl}
          onSelect={(file) => setPhotoUrl(URL.createObjectURL(file))}
          onRemove={() => setPhotoUrl(null)}
        />
        <div className="mt-6 border-t pt-5 text-center">
          <p className="font-heading text-lg font-semibold wrap-anywhere">{profile.name}</p>
          <p className="mt-0.5 text-sm wrap-anywhere text-muted-foreground">{profile.email}</p>
          <Badge variant="secondary" className="mt-3">
            {roleLabels[profile.role]}
          </Badge>
        </div>
      </div>

      <div className="rounded-2xl border bg-card shadow-sm">
        <div className="grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
          <h2 className="text-xl font-semibold sm:col-span-2">Personal information</h2>

          <FormField {...fieldProps("name")} label="Full name">
            <Input {...bind("name")} autoComplete="name" className="h-11" />
          </FormField>
          <FormField id="profile-email" label="Email">
            <Input
              id="profile-email"
              type="email"
              value={profile.email}
              readOnly
              aria-describedby="profile-email-help"
              className="h-11 bg-muted text-muted-foreground"
            />
            <p id="profile-email-help" className="text-xs text-muted-foreground">
              This is your login email, so it can&apos;t be changed here.
            </p>
          </FormField>
          <FormField {...fieldProps("phone")} label="Phone number">
            <Input {...bind("phone")} type="tel" autoComplete="tel" className="h-11" />
          </FormField>
          <FormField {...fieldProps("dateOfBirth")} label="Date of birth">
            <Input {...bind("dateOfBirth")} type="date" autoComplete="bday" className="h-11" />
          </FormField>
          <FormField {...fieldProps("gender")} label="Gender">
            <OptionSelect
              {...controlProps("gender")}
              options={genders}
              value={fields.gender}
              onChange={(value) => setField("gender", value)}
            />
          </FormField>
          <FormField {...fieldProps("city")} label="City">
            <OptionSelect
              {...controlProps("city")}
              options={cities}
              value={fields.city}
              onChange={(value) => setField("city", value)}
            />
          </FormField>
          <FormField {...fieldProps("bio")} label="Bio" optional className="sm:col-span-2">
            <Textarea
              {...bind("bio")}
              maxLength={BIO_LIMIT}
              aria-describedby="profile-bio-help"
              className="min-h-28"
            />
            <div className="flex justify-between gap-4 text-xs text-muted-foreground">
              <p id="profile-bio-help">{bioHelp[profile.role]}</p>
              <p className="shrink-0 tabular-nums">
                {fields.bio.length} / {BIO_LIMIT}
              </p>
            </div>
          </FormField>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t px-6 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-8">
          {hasChanges && (
            <>
              <p className="text-center text-sm text-muted-foreground sm:mr-auto">
                You have unsaved changes
              </p>
              <Button
                type="button"
                variant="ghost"
                size="lg"
                onClick={() => {
                  reset();
                  setPhotoUrl(savedPhoto);
                }}
              >
                Undo changes
              </Button>
            </>
          )}
          <Button type="submit" size="lg" disabled={!hasChanges}>
            Save changes
          </Button>
        </div>
      </div>
    </form>
  );
}

function OptionSelect({
  options,
  value,
  onChange,
  ...triggerProps
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
} & Omit<React.ComponentProps<typeof SelectTrigger>, "value" | "onChange">) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger {...triggerProps} className="h-11! w-full">
        {/* The label is passed in so it's visible before JavaScript loads */}
        <SelectValue placeholder="Choose one">
          {options.find((option) => option.value === value)?.label}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
