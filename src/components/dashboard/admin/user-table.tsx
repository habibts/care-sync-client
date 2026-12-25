"use client";

import { useState, useTransition } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { changeRole } from "@/app/actions/admin";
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
import { settle } from "@/lib/settle";
import type { ManagedUser, Role } from "@/types";

const roles = Object.keys(roleLabels) as Role[];

const articles: Record<Role, string> = { patient: "a", operator: "a", admin: "an" };

const roleEffects: Record<Role, string> = {
  patient: "They'll only be able to book and manage their own appointments.",
  operator:
    "They'll get the doctor dashboard. Patients can't book them until their license is approved.",
  admin: "They'll be able to approve doctors, change roles and see every payment.",
};

/** The new list comes back together with the answer to each change. */
export function UserTable({
  users,
  currentUserId,
}: {
  users: ManagedUser[];
  currentUserId: string;
}) {
  // Kept while the window closes, so its text doesn't disappear first
  const [change, setChange] = useState<{ user: ManagedUser; role: Role } | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, startSaving] = useTransition();

  function saveRole() {
    if (!change) return;
    const { user, role } = change;
    startSaving(async () => {
      const result = await settle(changeRole(user.id, role));
      if (result.ok) toast.success(`${user.name} is now ${articles[role]} ${roleLabels[role].toLowerCase()}`);
      else toast.error("The role wasn't changed", { description: result.message });
    });
  }

  if (users.length === 0) {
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
        {users.map((user) => {
          // While it's being saved, the row already shows the new role
          const isChanging = isSaving && change?.user.id === user.id;
          const role = isChanging ? change.role : user.role;
          return (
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
                    value={role}
                    disabled={isSaving}
                    onValueChange={(chosen) => {
                      setChange({ user, role: chosen as Role });
                      setIsOpen(true);
                    }}
                  >
                    <SelectTrigger className="w-full" aria-label={`Role of ${user.name}`}>
                      {/* Label passed in so it shows before the page finishes loading */}
                      <SelectValue>
                        {roleLabels[role]}
                        {isChanging && (
                          <LoaderCircle className="animate-spin" aria-label="Saving the role" />
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((option) => (
                        <SelectItem key={option} value={option}>
                          {roleLabels[option]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </td>
            </tr>
          );
        })}
      </DataTable>

      <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Change {change?.user.name} to {change && roleLabels[change.role]}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {change && roleEffects[change.role]}
              {change?.user.role === "operator" &&
                " If they are listed as a doctor, their profile is suspended."}
            </AlertDialogDescription>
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
