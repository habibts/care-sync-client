import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import type { MyDoctorProfile } from "@/types";

/** Shown instead of the dashboard until an admin has approved the doctor. */
export function ProfileStatus({ profile }: { profile: MyDoctorProfile | null }) {
  const messages = {
    missing: {
      title: "Your doctor profile isn't set up yet",
      description:
        "We need your specialty, clinic and medical license before patients can book you. Contact us to send them.",
    },
    pending: {
      title: "We're checking your application",
      description: "An admin is checking your medical license. Your dashboard opens once it's approved.",
    },
    rejected: {
      title: "Your application wasn't approved",
      description: profile?.rejectReason ?? "Contact us to find out what is missing.",
    },
    suspended: {
      title: "Your doctor profile is suspended",
      description: "Patients can't book you at the moment. Contact us if you think this is a mistake.",
    },
  };
  const status = profile?.status ?? "missing";
  if (status === "active") return null;

  return (
    <EmptyState {...messages[status]}>
      <Button asChild>
        <Link href="/contact">Contact support</Link>
      </Button>
    </EmptyState>
  );
}
