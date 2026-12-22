import type { Metadata } from "next";
import { TableToolbar } from "@/components/dashboard/admin/table-toolbar";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { DataTable } from "@/components/dashboard/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { getAllAppointments } from "@/data/sample-admin";
import { formatSlot } from "@/lib/format";
import { matchesQuery, readTableQuery } from "@/lib/table-query";
import type { AppointmentStatus } from "@/types";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "All Appointments" };

const views: { value: string; label: string; statuses?: AppointmentStatus[] }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active", statuses: ["pending", "confirmed", "in-progress"] },
  { value: "completed", label: "Completed", statuses: ["completed"] },
  { value: "cancelled", label: "Cancelled", statuses: ["cancelled"] },
];

export default async function AdminAppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireUser("admin");
  const { view, query } = readTableQuery(await searchParams, views);
  const statuses = views.find((v) => v.value === view)?.statuses;
  const appointments = getAllAppointments().filter(
    (a) =>
      (!statuses || statuses.includes(a.status)) &&
      matchesQuery(query, a._id, a.patientName, a.doctorName),
  );

  return (
    <>
      <DashboardHeading title="Appointments" description="The newest bookings are on top." />
      <TableToolbar
        label="Filter appointments"
        path="/dashboard/admin/appointments"
        views={views}
        view={view}
        query={query}
        placeholder="Search patient, doctor or ID"
      />
      {appointments.length === 0 ? (
        <EmptyState title="No appointments match" description="Try another search or status." />
      ) : (
        <DataTable
          headings={[
            { label: "Booking", className: "hidden md:table-cell" },
            { label: "Patient and doctor" },
            { label: "Time", className: "hidden sm:table-cell" },
            { label: "Status" },
          ]}
        >
          {appointments.map((appointment) => (
            <tr key={appointment._id}>
              <td className="hidden tabular-nums md:table-cell">{appointment._id}</td>
              <td>
                <p className="font-medium">{appointment.patientName}</p>
                <p className="mt-0.5 text-muted-foreground">{appointment.doctorName}</p>
                <p className="mt-0.5 text-muted-foreground sm:hidden">
                  {formatSlot(appointment.startsAt)}
                </p>
              </td>
              <td className="hidden sm:table-cell">
                <p>{formatSlot(appointment.startsAt)}</p>
                <p className="mt-0.5 text-muted-foreground">
                  {appointment.mode === "online" ? "Online" : "In person"}
                </p>
              </td>
              <td>
                <StatusBadge status={appointment.status} />
              </td>
            </tr>
          ))}
        </DataTable>
      )}
    </>
  );
}
