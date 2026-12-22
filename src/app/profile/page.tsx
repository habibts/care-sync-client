import type { Metadata } from "next";
import { ProfileForm } from "@/components/profile/profile-form";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Update your personal information, phone number, bio and photo.",
  robots: { index: false }, // private page, keep it out of search results
};

export default async function ProfilePage() {
  const user = await requireUser();
  // TODO (profile step): load these from GET /api/users/me
  const details = { phone: "", dateOfBirth: "", gender: "", city: "", bio: "" };

  return (
    <div className="container-page pt-8 sm:pt-12">
      <h1 className="text-3xl sm:text-4xl">My profile</h1>
      <p className="mt-2 mb-10 text-muted-foreground">
        Keep your details up to date so clinics can reach you.
      </p>
      <ProfileForm profile={{ ...user, ...details }} />
    </div>
  );
}
