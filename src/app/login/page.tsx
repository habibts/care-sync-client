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
  const params = await searchParams;
  const redirect = safeRedirect(params.redirect);
  const destination = redirect ?? "/dashboard";
  // Someone who came from a doctor's page was in the middle of booking.
  const isBooking = redirect?.startsWith("/doctors/");

  return (
    <AuthShell
      title="Welcome back"
      description={
        isBooking ? "Log in to finish booking your appointment." : "Log in to your CareSync account."
      }
    >
      {/* Google sends people back here with ?error=... when its login doesn't finish */}
      {params.error && (
        <p role="alert" className="mb-5 rounded-lg bg-destructive/10 px-4 py-3 text-destructive">
          {params.error === "account_not_linked"
            ? "This email already has a CareSync account. Log in with your password."
            : "Google login didn't finish. Please try again, or use your email."}
        </p>
      )}
      <GoogleButton redirect={destination} />
      <LoginForm redirect={destination} />
      <p className="mt-7 text-muted-foreground">
        New to CareSync?{" "}
        <Link
          href={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register"}
          className="text-link"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
