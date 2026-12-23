"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { sendApplication } from "@/app/actions/doctor-application";
import { saveLicense, savePhoto } from "@/app/actions/uploads";
import { ChoiceCards } from "@/components/shared/choice-cards";
import { DocumentPicker } from "@/components/shared/document-picker";
import { FormField } from "@/components/shared/form-field";
import { OptionSelect } from "@/components/shared/option-select";
import { PhotoField } from "@/components/shared/photo-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useFormFields } from "@/hooks/use-form-fields";
import { authClient } from "@/lib/auth-client";
import { cityOptions } from "@/lib/constants";
import { settle } from "@/lib/settle";
import { isHttpsUrl, splitList } from "@/lib/validation";
import type { Attachment, ConsultationMode, MyDoctorProfile } from "@/types";

// The API has the same limits
const BIO_LIMIT = 1000;
const LIST_LIMITS = { qualifications: 10, languages: 8, expertise: 12 };

type VisitChoice = ConsultationMode | "both";
const visitChoices: { value: VisitChoice; label: string }[] = [
  { value: "both", label: "Both" },
  { value: "in-person", label: "In person" },
  { value: "online", label: "Online" },
];

/** What an admin needs to know before patients can book a doctor. Filled in when `profile` exists. */
export function ApplicationForm({
  profile,
  license,
  accountPhoto,
  departments,
}: {
  profile: MyDoctorProfile | null;
  /** The license that is already on our server */
  license: Attachment | null;
  accountPhoto?: string | null;
  departments: { value: string; label: string }[];
}) {
  const { refetch } = authClient.useSession();
  const [isSending, startSending] = useTransition();
  const [problem, setProblem] = useState<string>(); // what the server said
  const [visits, setVisits] = useState<VisitChoice>(
    profile?.modes.length === 1 ? profile.modes[0] : "both",
  );
  const [licenseFile, setLicenseFile] = useState<File>();
  const [photo, setPhoto] = useState<File>();
  const currentPhoto = profile?.image ?? accountPhoto;

  const { fields, setField, showErrors, bind, controlProps, fieldProps } = useFormFields(
    "application",
    {
      specialization: profile?.specialization ?? "",
      department: profile?.department.slug ?? "",
      qualifications: profile?.qualifications.join(", ") ?? "",
      experienceYears: profile ? String(profile.experienceYears) : "",
      licenseNumber: profile?.licenseNumber ?? "",
      license: "", // the file itself is in licenseFile
      clinicName: profile?.clinic.name ?? "",
      city: profile?.city ?? "",
      consultationFee: profile ? String(profile.consultationFee) : "",
      bio: profile?.bio ?? "",
      expertise: profile?.expertise.join(", ") ?? "",
      languages: profile?.languages.join(", ") ?? "",
      image: "", // a link, instead of an uploaded photo
    },
  );

  function findErrors() {
    const errors: Partial<Record<keyof typeof fields, string>> = {};
    const isShort = (name: keyof typeof fields, least: number) => fields[name].trim().length < least;
    const isWhole = (text: string, least: number, most: number) =>
      /^\d+$/.test(text.trim()) && Number(text) >= least && Number(text) <= most;
    const checkList = (name: keyof typeof LIST_LIMITS, missing: string) => {
      const items = splitList(fields[name]);
      if (items.length === 0) errors[name] = missing;
      else if (items.length > LIST_LIMITS[name])
        errors[name] = `List up to ${LIST_LIMITS[name]}, separated by commas.`;
      else if (items.some((item) => item.length > 80))
        errors[name] = "Put a comma between them. Each one can have up to 80 characters.";
    };

    if (isShort("specialization", 3)) errors.specialization = "Enter your specialty.";
    if (!departments.some(({ value }) => value === fields.department))
      errors.department = "Choose a department.";
    checkList("qualifications", "Enter at least one, like MBBS.");
    if (!isWhole(fields.experienceYears, 0, 70))
      errors.experienceYears = "Enter the number of years, from 0 to 70.";
    if (isShort("licenseNumber", 4)) errors.licenseNumber = "Enter the number on your license.";
    if (!licenseFile && !license) errors.license = "Add your license, so an admin can check it.";
    if (isShort("clinicName", 3)) errors.clinicName = "Enter the name of your clinic or hospital.";
    if (!fields.city) errors.city = "Choose a city.";
    if (!isWhole(fields.consultationFee, 100, 20_000))
      errors.consultationFee = "Enter a fee from 100 to 20,000 taka.";
    if (isShort("bio", 20)) errors.bio = "Write a little more (at least 20 characters).";
    checkList("expertise", "Enter at least one, like Hypertension.");
    checkList("languages", "Enter at least one, like Bangla.");
    if (fields.image.trim() && !isHttpsUrl(fields.image))
      errors.image = "Enter a full link that starts with https://";
    else if (!fields.image.trim() && !photo && !currentPhoto)
      errors.image = "Add a photo, so patients can recognize you.";
    return errors;
  }

  async function send() {
    // The files go first: if one fails, nothing has been sent to the admin yet
    if (licenseFile) {
      const saved = await settle(saveLicense(licenseFile));
      if (!saved.ok) return setProblem(`Your license wasn't saved. ${saved.message}`);
    }
    if (photo) {
      const saved = await settle(savePhoto(photo));
      if (!saved.ok) return setProblem(saved.message);
      void refetch(); // shows the new photo in the menu at the top
    }
    const result = await settle(
      sendApplication({
        specialization: fields.specialization.trim(),
        department: fields.department,
        qualifications: splitList(fields.qualifications),
        experienceYears: Number(fields.experienceYears),
        licenseNumber: fields.licenseNumber.trim(),
        clinicName: fields.clinicName.trim(),
        city: fields.city,
        consultationFee: Number(fields.consultationFee),
        modes: visits === "both" ? ["in-person", "online"] : [visits],
        bio: fields.bio.trim(),
        languages: splitList(fields.languages),
        expertise: splitList(fields.expertise),
        image: fields.image.trim() || undefined,
      }),
    );
    if (result.ok) toast.success("Your application is sent");
    else setProblem(result.message);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setProblem(undefined);
    if (showErrors(findErrors())) startSending(send);
  }

  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      noValidate
      className="surface grid animate-enter gap-9 p-5 sm:p-8"
    >
      <Section title="Your specialty">
        <FormField {...fieldProps("specialization")} label="Specialty">
          <Input
            {...bind("specialization")}
            maxLength={80}
            placeholder="Pediatric Cardiologist"
            className="h-11"
          />
        </FormField>
        <FormField {...fieldProps("department")} label="Department">
          <OptionSelect
            {...controlProps("department")}
            options={departments}
            value={fields.department}
            onChange={(value) => setField("department", value)}
          />
        </FormField>
        <FormField {...fieldProps("qualifications")} label="Qualifications">
          <Input {...bind("qualifications")} placeholder="MBBS, MD (Cardiology)" className="h-11" />
        </FormField>
        <FormField {...fieldProps("experienceYears")} label="Years of experience">
          <Input {...bind("experienceYears")} type="number" inputMode="numeric" min={0} className="h-11" />
        </FormField>
      </Section>

      <Section title="Medical license">
        <FormField {...fieldProps("licenseNumber")} label="License number">
          <Input {...bind("licenseNumber")} maxLength={40} autoComplete="off" className="h-11" />
        </FormField>
        <div role="group" aria-labelledby="application-license-label" className="grid content-start gap-2">
          <p id="application-license-label" className="text-sm leading-none font-medium">
            License file
          </p>
          <DocumentPicker
            id={fieldProps("license").id}
            label={license ? "Replace license" : "Upload license"}
            file={licenseFile}
            onChange={(file) => {
              setLicenseFile(file);
              setField("license", ""); // clears its error
            }}
            isRequired
            error={fieldProps("license").error}
          />
          {license && !licenseFile && (
            <p className="text-sm">
              We have{" "}
              <a href={license.url} target="_blank" rel="noopener noreferrer" className="text-link wrap-anywhere">
                {license.name}
              </a>
              .
            </p>
          )}
        </div>
      </Section>

      <Section title="Where and how you see patients">
        <FormField {...fieldProps("clinicName")} label="Clinic or hospital">
          <Input {...bind("clinicName")} maxLength={100} className="h-11" />
        </FormField>
        <FormField {...fieldProps("city")} label="City">
          <OptionSelect
            {...controlProps("city")}
            options={cityOptions}
            value={fields.city}
            onChange={(value) => setField("city", value)}
          />
        </FormField>
        <FormField {...fieldProps("consultationFee")} label="Consultation fee (৳)">
          <Input
            {...bind("consultationFee")}
            type="number"
            inputMode="numeric"
            min={100}
            className="h-11"
          />
        </FormField>
        <div className="grid content-start gap-2">
          <p aria-hidden="true" className="text-sm leading-none font-medium">
            Consultation type
          </p>
          <ChoiceCards
            legend="Consultation type"
            name="application-visits"
            options={visitChoices}
            value={visits}
            onChange={setVisits}
            className="sm:grid-cols-3"
          />
        </div>
      </Section>

      <Section title="What patients see">
        <FormField {...fieldProps("bio")} label="About you" className="sm:col-span-2">
          <Textarea {...bind("bio")} maxLength={BIO_LIMIT} className="min-h-32" />
        </FormField>
        <FormField {...fieldProps("expertise")} label="Conditions you treat">
          <Input {...bind("expertise")} placeholder="Hypertension, Chest pain" className="h-11" />
        </FormField>
        <FormField {...fieldProps("languages")} label="Languages">
          <Input {...bind("languages")} placeholder="Bangla, English" className="h-11" />
        </FormField>
        <div className="sm:col-span-2">
          <PhotoField
            name={profile?.name ?? ""}
            file={photo}
            current={currentPhoto}
            isRequired
            onFileChange={(file) => {
              setPhoto(file);
              setField("image", "");
            }}
            inputProps={bind("image")}
            linkError={fieldProps("image").error}
            onLinkClear={() => setField("image", "")}
          />
        </div>
      </Section>

      <div className="grid gap-4 border-t pt-6">
        {problem && (
          <p role="alert" className="text-sm text-destructive">
            {problem}
          </p>
        )}
        <Button type="submit" size="lg" disabled={isSending} className="justify-self-start">
          {isSending ? "Sending…" : "Send application"}
        </Button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
      <h2 className="text-xl sm:col-span-2">{title}</h2>
      {children}
    </section>
  );
}
