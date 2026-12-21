import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleButton } from "@/components/auth/google-button";
import { LoginForm } from "@/components/auth/login-form";
import { safeRedirect } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Log In",
  description: "Log in to CareSync to manage your appointments, prescriptions and payments.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const redirect = safeRedirect((await searchParams).redirect);
  // Someone who came from a doctor's page was in the middle of booking.
  const isBooking = redirect?.startsWith("/doctors/");

  return (
    <AuthShell
      title="Welcome back"
      description={
        isBooking ? "Log in to finish booking your appointment." : "Log in to your CareSync account."
      }
    >
      <GoogleButton />
      <LoginForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to CareSync?{" "}
        <Link
          href={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register"}
          className="font-medium text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
