import type { Metadata } from "next";
import { ProfileForm } from "@/components/profile/profile-form";
import { sampleProfile } from "@/data/sample-user";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Update your personal information, phone number, bio and photo.",
  robots: { index: false }, // private page, keep it out of search results
};

// TODO (auth step): send logged-out visitors to /login?redirect=/profile
// and load the signed-in person instead of the sample.
export default function ProfilePage() {
  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-3xl font-bold sm:text-4xl">My profile</h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        Keep your details up to date so clinics can reach you.
      </p>
      <ProfileForm profile={sampleProfile} />
    </div>
  );
}
