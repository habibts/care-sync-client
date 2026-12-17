"use client";

import Link from "next/link";
import { CalendarDays, LayoutDashboard, LogOut, UserRoundCog } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { dashboardRoutes } from "@/lib/constants";
import { getInitials } from "@/lib/format";
import type { SessionUser } from "@/types";

const roleLabel = { patient: "Patient", operator: "Doctor", admin: "Admin" } as const;

/** The second dropdown item changes with the role, as the assignment describes */
const appointmentsLink = {
  patient: { label: "My Appointments", href: "/dashboard/patient/appointments" },
  operator: { label: "Schedule Queue", href: "/dashboard/operator/queue" },
  admin: { label: "All Appointments", href: "/dashboard/admin/appointments" },
} as const;

/** Avatar + name + role badge that opens the account dropdown (logged-in users only) */
export function UserMenu({ user }: { user: SessionUser }) {
  const appointments = appointmentsLink[user.role];

  function handleLogout() {
    // TODO (auth step): call Better Auth signOut() before showing the toast
    toast.success("You have been logged out safely.");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-2 rounded-full p-0.5 outline-none ring-ring/50 transition hover:bg-muted focus-visible:ring-3 lg:pr-3"
        aria-label="Open account menu"
      >
        <Avatar className="size-9">
          {user.image && <AvatarImage src={user.image} alt={user.name} />}
          <AvatarFallback className="bg-secondary font-semibold text-secondary-foreground">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
        <span className="hidden flex-col items-start leading-tight lg:flex">
          <span className="text-sm font-medium">{user.name}</span>
          <span className="text-xs text-muted-foreground">{roleLabel[user.role]}</span>
        </span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex items-center justify-between gap-2 py-2">
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-foreground">{user.name}</span>
            <span className="block truncate text-xs font-normal text-muted-foreground">
              {user.email}
            </span>
          </span>
          <Badge variant="secondary">{roleLabel[user.role]}</Badge>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href={dashboardRoutes[user.role]}>
              <LayoutDashboard /> Dashboard
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={appointments.href}>
              <CalendarDays /> {appointments.label}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/profile">
              <UserRoundCog /> Profile Settings
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={handleLogout}>
          <LogOut /> Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
