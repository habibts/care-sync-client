import type { Metadata } from "next";
import { TableToolbar } from "@/components/dashboard/admin/table-toolbar";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { DataTable } from "@/components/dashboard/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Pagination } from "@/components/shared/pagination";
import { getAllAppointments } from "@/lib/api";
import { bookingNumber, formatSlot } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { readTableQuery, toTableHref } from "@/lib/table-query";

export const metadata: Metadata = { title: "All Appointments" };

const path = "/dashboard/admin/appointments";

const views = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" }, // pending, confirmed or in progress
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default async function AdminAppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireUser("admin");
  const table = readTableQuery(await searchParams, views);
  const { view, query } = table;
  const { rows, page, totalPages } = await getAllAppointments({
    status: view === "all" ? undefined : view,
    search: query,
    page: table.page,
  });

  return (
    <>
      <DashboardHeading title="Appointments" description="The newest bookings are on top." />
      <TableToolbar
        label="Filter appointments"
        path={path}
        views={views}
        view={view}
        query={query}
        placeholder="Search patient, doctor or booking"
      />
      {rows.length === 0 ? (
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
          {rows.map((appointment) => (
            <tr key={appointment._id}>
              <td className="hidden tabular-nums md:table-cell">{bookingNumber(appointment._id)}</td>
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
      <div className="mt-6">
        <Pagination
          hrefFor={(target) => toTableHref(path, { ...table, page: target })}
          page={page}
          totalPages={totalPages}
        />
      </div>
    </>
  );
}
