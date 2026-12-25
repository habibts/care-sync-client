"use client";

import { useState, useTransition } from "react";
import { LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { removeDepartment, saveDepartment } from "@/app/actions/admin";
import { DepartmentForm } from "@/components/dashboard/admin/department-form";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { DepartmentTile } from "@/components/shared/department-icon";
import { EmptyState } from "@/components/shared/empty-state";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { settle } from "@/lib/settle";
import type { Department, DepartmentValues } from "@/types";

/** The new list comes back together with the answer to each change. */
export function DepartmentManager({ departments }: { departments: Department[] }) {
  const [editing, setEditing] = useState<Department | "new" | null>(null);

  async function save(values: DepartmentValues) {
    const department = editing === "new" ? undefined : editing?._id;
    const result = await settle(saveDepartment(values, department));
    if (result.ok) {
      setEditing(null);
      toast.success(department ? `${values.name} is saved` : `${values.name} is added`);
    }
    return result;
  }

  return (
    <>
      <DashboardHeading
        title="Departments"
        description="Patients choose from these when they look for a doctor. A department can be removed once it has no doctors."
      >
        <Button size="lg" onClick={() => setEditing("new")}>
          <Plus aria-hidden="true" /> Add department
        </Button>
      </DashboardHeading>

      {departments.length === 0 ? (
        <EmptyState title="There are no departments yet." />
      ) : (
        <ul className="grid gap-3">
          {departments.map((department) => (
            <DepartmentRow
              key={department._id}
              department={department}
              onEdit={() => setEditing(department)}
            />
          ))}
        </ul>
      )}

      <Dialog open={editing !== null} onOpenChange={(isOpen) => !isOpen && setEditing(null)}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing === "new" ? "Add a department" : "Edit department"}</DialogTitle>
            <DialogDescription>Everyone can see this on the website.</DialogDescription>
          </DialogHeader>
          {editing !== null && (
            <DepartmentForm
              department={editing === "new" ? undefined : editing}
              onSave={save}
              onClose={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function DepartmentRow({ department, onEdit }: { department: Department; onEdit: () => void }) {
  const { _id, name, slug, description, commonConditions, doctorCount } = department;
  const [isRemoving, startRemoving] = useTransition();
  const remove = () =>
    startRemoving(async () => {
      const result = await settle(removeDepartment(_id));
      if (result.ok) toast.success(`${name} is removed`);
      else toast.error(`${name} wasn't removed`, { description: result.message });
    });

  return (
    <li className="surface surface-hover group flex animate-enter gap-4 p-4 sm:items-center sm:p-5">
      <DepartmentTile slug={slug} />
      <div className="min-w-0 flex-1">
        <h2 className="text-lg">{name}</h2>
        <p className="text-sm text-pretty">{description}</p>
        <p className="mt-0.5 text-sm text-pretty text-muted-foreground">
          {commonConditions.join(", ")}
        </p>
        <p className="mt-1 text-sm font-medium">
          {doctorCount} {doctorCount === 1 ? "doctor" : "doctors"}
        </p>
      </div>
      <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
        <Button
          variant="ghost"
          size="icon-lg"
          disabled={isRemoving}
          onClick={onEdit}
          aria-label={`Edit ${name}`}
        >
          <Pencil aria-hidden="true" />
        </Button>
        {doctorCount === 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon-lg"
                disabled={isRemoving}
                aria-label={isRemoving ? `Removing ${name}` : `Remove ${name}`}
              >
                {isRemoving ? (
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 aria-hidden="true" />
                )}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Remove {name}?</AlertDialogTitle>
                <AlertDialogDescription>
                  It disappears from the website, and new doctors can&apos;t choose it anymore.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep it</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={remove}>
                  Remove department
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </li>
  );
}
