"use client";

import { useState } from "react";
import { Check, Circle, Stethoscope, UserRound } from "lucide-react";
import { toast } from "sonner";
import { PasswordInput } from "@/components/auth/password-input";
import { PhotoField } from "@/components/auth/photo-field";
import { ChoiceCards } from "@/components/shared/choice-cards";
import { DocumentPicker } from "@/components/shared/document-picker";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFormFields } from "@/hooks/use-form-fields";
import { cn } from "@/lib/utils";
import { isEmail, isHttpsUrl, isStrongPassword, passwordRules } from "@/lib/validation";
import type { Role } from "@/types";

// Admin accounts can't be created here; the server must refuse that role too.
type SignUpRole = Exclude<Role, "admin">;

const roles = [
  { value: "patient", label: "I'm a patient", icon: UserRound },
  { value: "operator", label: "I'm a doctor", icon: Stethoscope },
] as const;

export function RegisterForm({ defaultRole }: { defaultRole: SignUpRole }) {
  const [role, setRole] = useState<SignUpRole>(defaultRole);
  const [photo, setPhoto] = useState<File>();
  const [license, setLicense] = useState<File>();
  const { fields, setField, showErrors, bind, fieldProps } = useFormFields("register", {
    name: "",
    email: "",
    password: "",
    image: "",
  });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const isValid = showErrors({
      ...(fields.name.trim().length < 2 && { name: "Enter your full name." }),
      ...(!isEmail(fields.email) && { email: "Enter a valid email, like name@example.com." }),
      ...(!isStrongPassword(fields.password) && {
        password: "This password doesn't meet all the rules yet.",
      }),
      ...(fields.image.trim() &&
        !isHttpsUrl(fields.image) && { image: "Enter a full link that starts with https://" }),
    });
    if (!isValid) return;

    // TODO (auth step): authClient.signUp.email() with the role, then go to the `redirect`
    // page from the URL or to the person's dashboard. Send the photo and license files to our
    // server, which stores them and saves only their links with the account.
    toast.info("Your details look good, but accounts can't be created yet.", {
      description: "Sign-up will work once CareSync's login system is set up.",
    });
  }

  return (
    // method="post" keeps the password out of the URL if someone submits before the page is ready.
    <form method="post" onSubmit={handleSubmit} noValidate className="grid gap-5">
      <div>
        <ChoiceCards
          legend="What kind of account do you need?"
          name="role"
          options={roles}
          value={role}
          onChange={setRole}
        />
      </div>

      <FormField {...fieldProps("name")} label="Full name">
        <Input {...bind("name")} autoComplete="name" className="h-11" />
      </FormField>
      <FormField {...fieldProps("email")} label="Email">
        <Input {...bind("email")} type="email" autoComplete="email" className="h-11" />
      </FormField>

      <FormField {...fieldProps("password")} label="Password">
        <PasswordInput {...bind("password")} autoComplete="new-password" />
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm" aria-label="Password rules">
          {passwordRules.map((rule) => {
            const isMet = rule.test(fields.password);
            const Icon = isMet ? Check : Circle;
            return (
              <li
                key={rule.label}
                className={cn(
                  "flex items-center gap-1.5",
                  isMet ? "text-success-foreground" : "text-muted-foreground",
                )}
              >
                <Icon className={cn("shrink-0", isMet ? "size-4" : "mx-1 size-2")} aria-hidden="true" />
                {rule.label}
                <span className="sr-only">{isMet ? "(done)" : "(not yet)"}</span>
              </li>
            );
          })}
        </ul>
      </FormField>

      {role === "operator" && (
        <div role="group" aria-labelledby="license-label">
          <p id="license-label" className="text-sm font-medium">
            Medical license
          </p>
          <p className="mt-1 mb-3 text-sm text-muted-foreground">
            An admin checks it before patients can see your profile. You can also add it later.
          </p>
          <DocumentPicker label="Upload license" file={license} onChange={setLicense} />
        </div>
      )}

      <PhotoField
        name={fields.name}
        file={photo}
        onFileChange={setPhoto}
        inputProps={bind("image")}
        linkError={fieldProps("image").error}
        onLinkClear={() => setField("image", "")}
      />

      <Button type="submit" className="h-11 w-full">
        {role === "operator" ? "Create doctor account" : "Create account"}
      </Button>
    </form>
  );
}
