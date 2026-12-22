"use client";

import { useState } from "react";
import { toast } from "sonner";
import { DataTable } from "@/components/dashboard/data-table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { roleLabels } from "@/lib/constants";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDate } from "@/lib/format";
import { matchesQuery } from "@/lib/table-query";
import type { ManagedUser, Role } from "@/types";

const roles = Object.keys(roleLabels) as Role[];

const roleEffects: Record<Role, string> = {
  patient: "They'll only be able to book and manage their own appointments.",
  operator:
    "They'll get the doctor dashboard. Patients can't book them until their license is approved.",
  admin: "They'll be able to approve doctors, change roles and see every payment.",
};

export function UserTable({
  users: initial,
  currentUserId,
  view,
  query,
}: {
  users: ManagedUser[];
  currentUserId: string;
  view: string;
  query: string;
}) {
  const [users, setUsers] = useState(initial);
  const [change, setChange] = useState<{ user: ManagedUser; role: Role } | null>(null);

  const visible = users.filter(
    (user) =>
      (view === "all" || user.role === view) && matchesQuery(query, user.name, user.email),
  );

  function saveRole() {
    if (!change) return;
    // TODO (admin step): PATCH /api/admin/users/:id/role. The server must refuse
    // changes to your own role, so there is always at least one admin.
    setUsers((current) =>
      current.map((user) => (user.id === change.user.id ? { ...user, role: change.role } : user)),
    );
    toast.success(`${change.user.name} is now ${roleLabels[change.role]}`, {
      description: "This is a preview, so it resets when you refresh the page.",
    });
  }

  if (visible.length === 0) {
    return (
      <EmptyState title="No users match" description="Try another name or role." />
    );
  }

  return (
    <>
      <DataTable
        headings={[
          { label: "User" },
          { label: "Joined", className: "hidden sm:table-cell" },
          { label: "Role" },
        ]}
      >
        {visible.map((user) => (
          <tr key={user.id}>
            <td className="max-w-0 sm:max-w-none">
              <p className="truncate font-medium">{user.name}</p>
              <p className="mt-0.5 truncate text-muted-foreground">{user.email}</p>
            </td>
            <td className="hidden text-muted-foreground sm:table-cell">
              {formatDate(user.joinedAt)}
            </td>
            <td className="w-36 sm:w-44">
              {user.id === currentUserId ? (
                <p>
                  {roleLabels[user.role]} <span className="text-muted-foreground">(you)</span>
                </p>
              ) : (
                <Select
                  value={user.role}
                  onValueChange={(role) => setChange({ user, role: role as Role })}
                >
                  <SelectTrigger className="w-full" aria-label={`Role of ${user.name}`}>
                    {/* Label passed in so it shows before the page finishes loading */}
                    <SelectValue>{roleLabels[user.role]}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role} value={role}>
                        {roleLabels[role]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </td>
          </tr>
        ))}
      </DataTable>

      <AlertDialog open={change !== null} onOpenChange={(isOpen) => !isOpen && setChange(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Change {change?.user.name} to {change && roleLabels[change.role]}?
            </AlertDialogTitle>
            <AlertDialogDescription>{change && roleEffects[change.role]}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep as is</AlertDialogCancel>
            <AlertDialogAction onClick={saveRole}>Change role</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
