import type { Metadata } from "next";
import { PracticeForm } from "@/components/profile/practice-form";
import { ProfileForm } from "@/components/profile/profile-form";
import { getApprovedDoctor, getMyAccount } from "@/lib/api";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Update your personal information, phone number, bio and photo.",
  robots: { index: false }, // private page, keep it out of search results
};

export default async function ProfilePage() {
  const { role } = await requireUser();
  const [account, doctor] = await Promise.all([
    getMyAccount(),
    role === "operator" ? getApprovedDoctor() : null,
  ]);

  return (
    <div className="container-page pt-8 sm:pt-12">
      <h1 className="text-3xl sm:text-4xl">My profile</h1>
      <p className="mt-2 mb-10 text-muted-foreground">
        Keep your details up to date so clinics can reach you. Only your name is required.
      </p>
      <ProfileForm profile={account} hasPublicBio={doctor !== null} />
      {doctor && (
        <div className="mt-6 lg:ml-[19.5rem]">
          <PracticeForm doctor={doctor} />
        </div>
      )}
    </div>
  );
}
