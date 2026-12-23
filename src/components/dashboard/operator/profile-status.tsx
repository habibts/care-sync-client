import Link from "next/link";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { Notice } from "@/components/dashboard/notice";
import { ApplicationForm } from "@/components/dashboard/operator/application-form";
import { PendingApplication } from "@/components/dashboard/operator/pending-application";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { getDepartments, getMyLicense } from "@/lib/api";
import type { MyDoctorProfile, SessionUser } from "@/types";

/**
 * Shown instead of the dashboard until an admin has approved the doctor:
 * the application form, or where the application stands.
 */
export async function ProfileStatus({
  profile,
  user,
}: {
  profile: MyDoctorProfile | null;
  user: SessionUser;
}) {
  if (profile?.status === "suspended") {
    return (
      <EmptyState
        title="Your doctor profile is suspended"
        description="Patients can't book you at the moment. Contact us if you think this is a mistake."
      >
        <Button asChild>
          <Link href="/contact">Contact support</Link>
        </Button>
      </EmptyState>
    );
  }

  const [departments, license] = await Promise.all([getDepartments(), getMyLicense()]);
  const form = (
    <ApplicationForm
      profile={profile}
      license={license}
      accountPhoto={user.image}
      departments={departments.map(({ slug, name }) => ({ value: slug, label: name }))}
    />
  );

  if (profile?.status === "pending") return <PendingApplication>{form}</PendingApplication>;

  if (profile?.status === "rejected") {
    return (
      <>
        <DashboardHeading
          title="Your application wasn't approved"
          description="Correct it below and send it again."
        />
        <div className="grid gap-6">
          <Notice>
            <strong className="font-semibold">What the admin wrote:</strong> {profile.rejectReason}
          </Notice>
          {form}
        </div>
      </>
    );
  }

  return (
    <>
      <DashboardHeading
        title={`Welcome, ${user.name}`}
        description="Tell us about your work. An admin checks your license before patients can book you."
      />
      {form}
    </>
  );
}
