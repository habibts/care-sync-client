"use client";

import { usePathname } from "next/navigation";
import { sampleProfile } from "@/data/sample-user";
import { Navbar } from "./navbar";

/**
 * UI phase only: shows the sample patient as logged in on pages that need an account,
 * so the account menu can be seen and used. Other pages show Login and Register.
 * TODO (auth step): delete this file and pass the Better Auth session user to <Navbar>.
 */
export function PreviewNavbar() {
  const pathname = usePathname();
  const needsAccount = pathname === "/profile" || pathname.startsWith("/dashboard/patient");
  return <Navbar user={needsAccount ? sampleProfile : null} />;
}
