"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, LayoutDashboard, LogOut, UserRoundCog } from "lucide-react";
import { toast } from "sonner";
import { startPageProgress } from "@/components/layout/page-progress";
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
import { authClient } from "@/lib/auth-client";
import { dashboardRoutes, roleLabels } from "@/lib/constants";
import { getInitials } from "@/lib/format";
import type { SessionUser } from "@/types";

/** The second dropdown item changes with the role, as the assignment describes */
const appointmentsLink = {
  patient: { label: "My Appointments", href: "/dashboard/patient/appointments" },
  operator: { label: "Schedule Queue", href: "/dashboard/operator/queue" },
  admin: { label: "All Appointments", href: "/dashboard/admin/appointments" },
} as const;

/** Avatar + name + role badge that opens the account dropdown (logged-in users only) */
export function UserMenu({ user }: { user: SessionUser }) {
  const router = useRouter();
  const appointments = appointmentsLink[user.role];

  async function handleLogout() {
    // Everyone may see the homepage, so it can open while the logout is still running
    startPageProgress("/");
    router.push("/");
    const { error } = await authClient.signOut();
    if (error) {
      toast.error("We couldn't log you out. Please try again.");
      return;
    }
    toast.success("You have been logged out safely.");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-2.5 rounded-md p-1 text-left transition-colors outline-none hover:bg-white/14 focus-visible:ring-2 focus-visible:ring-board-foreground aria-expanded:bg-white/14 lg:pr-2.5"
        aria-label="Open account menu"
      >
        <Avatar className="size-9">
          {user.image && <AvatarImage src={user.image} alt={user.name} />}
          <AvatarFallback className="bg-secondary font-semibold text-secondary-foreground">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
        <span className="hidden flex-col items-start lg:flex">
          <span className="text-sm leading-tight font-semibold">{user.name}</span>
          <span className="text-xs leading-tight text-board-muted">{roleLabels[user.role]}</span>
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
          <Badge variant="secondary">{roleLabels[user.role]}</Badge>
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
