"use client";

import { useState } from "react";
import { Check, Circle } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { saveLicense, savePhoto } from "@/app/actions/uploads";
import { PasswordInput } from "@/components/auth/password-input";
import { ChoiceCards } from "@/components/shared/choice-cards";
import { DocumentPicker } from "@/components/shared/document-picker";
import { startPageProgress } from "@/components/layout/page-progress";
import { FormField } from "@/components/shared/form-field";
import { PhotoField } from "@/components/shared/photo-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFormFields } from "@/hooks/use-form-fields";
import { authClient, authErrorMessage } from "@/lib/auth-client";
import { pageAfterLogin } from "@/lib/constants";
import { settle } from "@/lib/settle";
import { cn } from "@/lib/utils";
import { isEmail, isHttpsUrl, isStrongPassword, passwordRules } from "@/lib/validation";
import type { Role } from "@/types";

// Admin accounts can't be created here, and lib/auth.ts refuses that role too.
type SignUpRole = Exclude<Role, "admin">;

const roles = [
  { value: "patient", label: "I'm a patient" },
  { value: "operator", label: "I'm a doctor" },
] as const;

/** `redirect` is the page to open once the account is made. */
export function RegisterForm({
  defaultRole,
  redirect,
}: {
  defaultRole: SignUpRole;
  redirect: string;
}) {
  const router = useRouter();
  const { refetch } = authClient.useSession();
  const [isPending, setIsPending] = useState(false);
  const [role, setRole] = useState<SignUpRole>(defaultRole);
  const [photo, setPhoto] = useState<File>();
  const [license, setLicense] = useState<File>();
  const { fields, setField, showErrors, bind, fieldProps } = useFormFields("register", {
    name: "",
    email: "",
    password: "",
    image: "",
  });

  async function handleSubmit(event: React.FormEvent) {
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

    setIsPending(true);
    const { error } = await authClient.signUp.email({
      name: fields.name.trim(),
      email: fields.email.trim(),
      password: fields.password,
      role,
      image: fields.image.trim() || undefined,
    });
    if (error) {
      setIsPending(false);
      if (error.code?.startsWith("USER_ALREADY_EXISTS")) {
        showErrors({ email: "This email already has an account. Log in instead." });
      } else {
        toast.error(authErrorMessage(error));
      }
      return;
    }

    // The account exists now, so a file that fails only gets a message. It can be added again later.
    const failed: string[] = [];
    if (role === "operator" && license && !(await settle(saveLicense(license))).ok) failed.push("license");
    if (photo && !(await settle(savePhoto(photo))).ok) failed.push("photo");
    if (photo) await refetch(); // shows the photo in the menu at the top
    toast.success("Your account is ready", {
      description:
        failed.length > 0
          ? `Your ${failed.join(" and ")} couldn't be saved. You can add ${failed.length > 1 ? "them" : "it"} later.`
          : undefined,
    });
    const nextPage = pageAfterLogin(redirect, role);
    startPageProgress(nextPage);
    router.replace(nextPage);
    router.refresh();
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

      <Button type="submit" disabled={isPending} className="mt-1 h-12 w-full text-base">
        {isPending
          ? "Creating your account…"
          : role === "operator"
            ? "Create doctor account"
            : "Create account"}
      </Button>
    </form>
  );
}
