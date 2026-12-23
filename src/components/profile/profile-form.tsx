"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { saveDetails } from "@/app/actions/profile";
import { removePhoto, savePhoto } from "@/app/actions/uploads";
import { PhotoPicker } from "@/components/profile/photo-picker";
import { FormField } from "@/components/shared/form-field";
import { OptionSelect } from "@/components/shared/option-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useFormFields } from "@/hooks/use-form-fields";
import { authClient } from "@/lib/auth-client";
import { cityOptions, roleLabels } from "@/lib/constants";
import { settle } from "@/lib/settle";
import { isMobileNumber } from "@/lib/validation";
import type { AccountDetails, UserProfile } from "@/types";

const genders = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "other", label: "Other" },
];

const BIO_LIMIT = 300;

const bioHelp = {
  patient: "Anything your doctors should know, such as allergies or long-term conditions.",
  operator: "A short introduction for your patients.",
  admin: "A short note about you.",
};

/** Today's date in Bangladesh as "YYYY-MM-DD", which can be compared as text. */
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

/** The person's own details and photo. `hasPublicBio`: a doctor's bio is in the form below this one. */
export function ProfileForm({
  profile,
  hasPublicBio = false,
}: {
  profile: UserProfile;
  hasPublicBio?: boolean;
}) {
  const router = useRouter();
  const { refetch } = authClient.useSession();
  const [isSaving, startSaving] = useTransition();
  const [problem, setProblem] = useState<string>(); // what the server said

  const saved = {
    name: profile.name,
    phone: profile.phone,
    dateOfBirth: profile.dateOfBirth,
    gender: profile.gender,
    city: profile.city,
    bio: profile.bio,
  } satisfies AccountDetails;
  const { fields, setField, showErrors, reset, bind, controlProps, fieldProps } = useFormFields(
    "profile",
    saved,
  );
  const names = Object.keys(saved) as (keyof AccountDetails)[];

  const [savedPhoto, setSavedPhoto] = useState(profile.image ?? null);
  const [newPhoto, setNewPhoto] = useState<{ file: File; url: string } | "removed">();
  const preview = typeof newPhoto === "object" ? newPhoto.url : undefined;

  const hasNewDetails = names.some((name) => fields[name] !== saved[name]);
  const hasChanges = hasNewDetails || newPhoto !== undefined;

  // A chosen file gets a temporary "blob:" address. Free it when it's replaced.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  async function save() {
    if (hasNewDetails) {
      const details: AccountDetails = {
        ...fields,
        name: fields.name.trim(),
        phone: fields.phone.replace(/[\s-]/g, ""),
        bio: fields.bio.trim(),
      };
      const result = await settle(saveDetails(details));
      if (!result.ok) return setProblem(result.message);
      for (const name of names) setField(name, details[name]);
    }
    if (newPhoto) {
      const result = await settle<{ image: string | null }>(
        newPhoto === "removed" ? removePhoto() : savePhoto(newPhoto.file),
      );
      if (!result.ok) {
        setProblem(
          hasNewDetails ? `Your details are saved, but not your photo. ${result.message}` : result.message,
        );
        return;
      }
      setSavedPhoto(result.data.image);
      setNewPhoto(undefined);
      router.refresh();
    }
    toast.success("Your profile is saved");
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setProblem(undefined);
    const { name, phone, dateOfBirth } = fields;
    const isValid = showErrors({
      ...(name.trim().length < 2 && { name: "Enter your full name." }),
      ...(phone.trim() &&
        !isMobileNumber(phone) && {
          phone: "Enter a Bangladeshi mobile number, like 01712345678.",
        }),
      ...(dateOfBirth &&
        (dateOfBirth < "1900-01-01" || dateOfBirth > today()) && {
          dateOfBirth: "Enter your real date of birth.",
        }),
    });
    if (!isValid) return;

    startSaving(async () => {
      await save();
      void refetch(); // the name and photo in the menu at the top
    });
  }

  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      noValidate
      className="grid animate-enter items-start gap-6 lg:grid-cols-[18rem_1fr]"
    >
      <div className="surface p-5 sm:p-6">
        <PhotoPicker
          name={fields.name.trim() || profile.name}
          photoUrl={newPhoto === "removed" ? null : (preview ?? savedPhoto)}
          onSelect={(file) => setNewPhoto({ file, url: URL.createObjectURL(file) })}
          onRemove={() => setNewPhoto(savedPhoto ? "removed" : undefined)}
        />
        <div className="mt-6 border-t pt-4">
          <p className="font-heading text-lg font-semibold wrap-anywhere">{profile.name}</p>
          <p className="text-sm wrap-anywhere text-muted-foreground">{profile.email}</p>
          <Badge variant="secondary" className="mt-2.5">
            {roleLabels[profile.role]}
          </Badge>
        </div>
      </div>

      <div className="surface p-5 sm:p-8">
        <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
          <h2 className="text-2xl sm:col-span-2">Personal information</h2>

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
              options={cityOptions}
              value={fields.city}
              onChange={(value) => setField("city", value)}
            />
          </FormField>
          {!hasPublicBio && (
            <FormField {...fieldProps("bio")} label="Bio" className="sm:col-span-2">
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
          )}
        </div>

        {problem && (
          <p role="alert" className="mt-6 text-sm text-destructive">
            {problem}
          </p>
        )}
        <div className="mt-8 flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-end">
          {hasChanges && (
            <>
              <p className="text-center text-sm text-muted-foreground sm:mr-auto">
                You have unsaved changes
              </p>
              <Button
                type="button"
                variant="ghost"
                size="lg"
                disabled={isSaving}
                onClick={() => {
                  reset();
                  setNewPhoto(undefined);
                  setProblem(undefined);
                }}
              >
                Undo changes
              </Button>
            </>
          )}
          <Button type="submit" size="lg" disabled={!hasChanges || isSaving}>
            {isSaving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>
    </form>
  );
}
