"use client";

import { usePathname } from "next/navigation";
import { sampleAdminUser, sampleDoctorUser, sampleProfile } from "@/data/sample-user";
import { Navbar } from "./navbar";

/**
 * UI phase only: shows a sample person as logged in on pages that need an account,
 * so the account menu can be seen and used. Other pages show Login and Register.
 * TODO (auth step): delete this file and pass the Better Auth session user to <Navbar>.
 */
export function PreviewNavbar() {
  const pathname = usePathname();
  let user = null;
  if (pathname.startsWith("/dashboard/operator")) user = sampleDoctorUser;
  else if (pathname.startsWith("/dashboard/admin")) user = sampleAdminUser;
  else if (pathname.startsWith("/dashboard/patient") || pathname === "/profile") user = sampleProfile;
  return <Navbar user={user} />;
}
