"use client";

import { toast } from "sonner";
import { PasswordInput } from "@/components/auth/password-input";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFormFields } from "@/hooks/use-form-fields";
import { isEmail } from "@/lib/validation";

export function LoginForm() {
  const { fields, showErrors, bind, fieldProps } = useFormFields("login", {
    email: "",
    password: "",
  });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const isValid = showErrors({
      ...(!isEmail(fields.email) && { email: "Enter the email you signed up with." }),
      ...(!fields.password && { password: "Enter your password." }),
    });
    if (!isValid) return;

    // TODO (auth step): authClient.signIn.email(), then go to the `redirect` page
    // from the URL or to the person's dashboard.
    toast.info("Login isn't connected yet.", {
      description: "It will work once CareSync's login system is set up.",
    });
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
      <Button type="submit" className="mt-1 h-12 w-full text-base">
        Log in
      </Button>
    </form>
  );
}
