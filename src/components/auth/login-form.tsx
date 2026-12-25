"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PasswordInput } from "@/components/auth/password-input";
import { startPageProgress } from "@/components/layout/page-progress";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFormFields } from "@/hooks/use-form-fields";
import { authClient, authErrorMessage } from "@/lib/auth-client";
import { pageAfterLogin } from "@/lib/constants";
import { isEmail } from "@/lib/validation";
import type { Role } from "@/types";

/** `redirect` is the page to open after login. */
export function LoginForm({ redirect }: { redirect: string }) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const { fields, showErrors, bind, fieldProps } = useFormFields("login", {
    email: "",
    password: "",
  });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const isValid = showErrors({
      ...(!isEmail(fields.email) && { email: "Enter the email you signed up with." }),
      ...(!fields.password && { password: "Enter your password." }),
    });
    if (!isValid) return;

    setIsPending(true);
    const { data, error } = await authClient.signIn.email({
      email: fields.email.trim(),
      password: fields.password,
    });
    if (error) {
      setIsPending(false);
      toast.error(authErrorMessage(error));
      return;
    }
    toast.success(`Welcome back, ${data.user.name}`);
    const nextPage = pageAfterLogin(redirect, data.user.role as Role);
    startPageProgress(nextPage);
    router.replace(nextPage);
    router.refresh();
  }

  return (
    // method="post" keeps the password out of the URL if someone submits before the page is ready.
    <form method="post" onSubmit={handleSubmit} noValidate className="grid gap-5">
      <FormField {...fieldProps("email")} label="Email">
        <Input {...bind("email")} type="email" autoComplete="email" className="h-11" />
      </FormField>
      <FormField {...fieldProps("password")} label="Password">
        <PasswordInput {...bind("password")} autoComplete="current-password" />
      </FormField>
      <Button type="submit" disabled={isPending} className="mt-1 h-12 w-full text-base">
        {isPending ? "Logging in…" : "Log in"}
      </Button>
    </form>
  );
}
