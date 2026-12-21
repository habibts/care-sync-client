import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleButton } from "@/components/auth/google-button";
import { RegisterForm } from "@/components/auth/register-form";
import { safeRedirect } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Create an Account",
  description: "Join CareSync as a patient or a doctor.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const redirect = safeRedirect(params.redirect);
  // "Join as a doctor" links here with ?role=operator
  const defaultRole = params.role === "operator" ? "operator" : "patient";

  return (
    <AuthShell title="Create your account" description="It's free, and it takes about a minute.">
      <GoogleButton />
      {/* key: start again with the right role if the link changes while the page is open */}
      <RegisterForm key={defaultRole} defaultRole={defaultRole} />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login"}
          className="font-medium text-primary hover:underline"
        >
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
