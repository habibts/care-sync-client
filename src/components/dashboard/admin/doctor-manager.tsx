"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ApplicationReview } from "@/components/dashboard/admin/application-review";
import { DoctorRow } from "@/components/dashboard/admin/doctor-row";
import { ViewPills } from "@/components/dashboard/view-pills";
import { formatDate } from "@/lib/format";
import type { DoctorApplication, ManagedDoctor } from "@/types";

const PREVIEW_NOTE = "This is a preview, so it resets when you refresh the page.";

const views = [
  { value: "applications", label: "Applications", empty: "No applications are waiting." },
  { value: "active", label: "Active", empty: "No doctors are listed yet." },
  { value: "suspended", label: "Suspended", empty: "No doctors are suspended." },
];

export function DoctorManager({
  applications: initialApplications,
  doctors: initialDoctors,
  view,
}: {
  applications: DoctorApplication[];
  doctors: ManagedDoctor[];
  view?: string;
}) {
  const [applications, setApplications] = useState(initialApplications);
  const [doctors, setDoctors] = useState(initialDoctors);
  const active = views.find((v) => v.value === view) ?? views[0];
  const visible = doctors.filter((doctor) => doctor.status === active.value);
  const isEmpty = active.value === "applications" ? !applications.length : !visible.length;

  function decide(application: DoctorApplication, rejectReason?: string) {
    // TODO (admin step): PATCH /api/admin/applications/:id with approve, or reject and the reason.
    // The server emails the doctor and saves which admin decided.
    setApplications((current) => current.filter((a) => a._id !== application._id));
    if (rejectReason) {
      toast.success(`${application.name} was rejected`, { description: PREVIEW_NOTE });
      return;
    }
    setDoctors((current) => [
      {
        _id: application._id,
        name: application.name,
        specialization: application.specialization,
        clinicName: application.clinicName,
        city: application.city,
        isVerifiedBadge: true,
        status: "active",
      },
      ...current,
    ]);
    toast.success(`${application.name} is approved`, { description: PREVIEW_NOTE });
  }

  function update(doctor: ManagedDoctor, changes: Partial<ManagedDoctor>, message: string) {
    // TODO (admin step): PATCH /api/admin/doctors/:id
    setDoctors((current) => current.map((d) => (d._id === doctor._id ? { ...d, ...changes } : d)));
    toast.success(message, { description: PREVIEW_NOTE });
  }

  return (
    <>
      <ViewPills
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
        <p className="mt-6 rounded-2xl border border-dashed px-6 py-14 text-center text-muted-foreground">
          {active.empty}
        </p>
      ) : (
        <ul className="mt-6 divide-y rounded-2xl border bg-card shadow-sm">
          {active.value === "applications"
            ? applications.map((application) => (
                <li
                  key={application._id}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{application.name}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {application.specialization}, {application.clinicName}, {application.city}
                    </p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      Applied {formatDate(application.submittedAt)}
                    </p>
                  </div>
                  <ApplicationReview
                    application={application}
                    onDecide={(rejectReason) => decide(application, rejectReason)}
                  />
                </li>
              ))
            : visible.map((doctor) => (
                <DoctorRow
                  key={doctor._id}
                  doctor={doctor}
                  onUpdate={(changes, message) => update(doctor, changes, message)}
                />
              ))}
        </ul>
      )}
    </>
  );
}
