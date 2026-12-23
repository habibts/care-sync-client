"use client";

import { ApplicationReview } from "@/components/dashboard/admin/application-review";
import { DoctorRow } from "@/components/dashboard/admin/doctor-row";
import { ViewTabs } from "@/components/dashboard/view-tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDate } from "@/lib/format";
import type { DoctorApplication, ManagedDoctor } from "@/types";

const views = [
  { value: "applications", label: "Applications", empty: "No applications are waiting." },
  { value: "active", label: "Active", empty: "No doctors are listed yet." },
  { value: "suspended", label: "Suspended", empty: "No doctors are suspended." },
];

/** The new lists come back together with the answer to each change. */
export function DoctorManager({
  applications,
  doctors,
  view,
}: {
  applications: DoctorApplication[];
  doctors: ManagedDoctor[];
  view?: string;
}) {
  const active = views.find((v) => v.value === view) ?? views[0];
  const visible = doctors.filter((doctor) => doctor.status === active.value);
  const isEmpty = active.value === "applications" ? !applications.length : !visible.length;

  return (
    <>
      <ViewTabs
        label="Filter doctors"
        path="/dashboard/admin/doctors"
        views={views.map(({ value, label }) => ({
          value,
          label,
          count:
            value === "applications"
              ? applications.length
              : doctors.filter((doctor) => doctor.status === value).length,
        }))}
        active={active.value}
      />

      {isEmpty ? (
        <EmptyState title={active.empty} className="mt-5" />
      ) : (
        <ul className="mt-5 grid gap-3">
          {active.value === "applications"
            ? applications.map((application) => (
                <li
                  key={application._id}
                  className="surface surface-hover flex animate-enter flex-col gap-x-8 gap-y-3 p-4 sm:flex-row sm:p-5 sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-lg font-semibold">{application.name}</p>
                    <p className="text-sm">
                      {application.specialization}, {application.clinicName}, {application.city}
                    </p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      Applied {formatDate(application.submittedAt)}
                    </p>
                  </div>
                  <ApplicationReview application={application} />
                </li>
              ))
            : visible.map((doctor) => <DoctorRow key={doctor._id} doctor={doctor} />)}
        </ul>
      )}
    </>
  );
}
