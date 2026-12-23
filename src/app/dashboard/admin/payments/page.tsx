import type { Metadata } from "next";
import { TableToolbar } from "@/components/dashboard/admin/table-toolbar";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { DataTable } from "@/components/dashboard/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Pagination } from "@/components/shared/pagination";
import { getAllPayments } from "@/lib/api";
import { bookingNumber, formatDate, formatFee, formatTime } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { readTableQuery, toTableHref } from "@/lib/table-query";

export const metadata: Metadata = { title: "All Payments" };

const path = "/dashboard/admin/payments";

const views = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "unpaid", label: "Unpaid" },
];

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireUser("admin");
  const table = readTableQuery(await searchParams, views);
  const { view, query } = table;
  const { rows, page, totalPages, received } = await getAllPayments({
    status: view === "all" ? undefined : view,
    search: query,
    page: table.page,
  });

  return (
    <>
      <DashboardHeading
        title="Payments"
        description="Every payment made through Stripe, newest first."
      />
      <TableToolbar
        label="Filter payments"
        path={path}
        views={views}
        view={view}
        query={query}
        placeholder="Search name, booking or transaction"
      />
      {rows.length === 0 ? (
        <EmptyState title="No payments match" description="Try another search or status." />
      ) : (
        <>
          <DataTable
            headings={[
              { label: "Transaction", className: "hidden md:table-cell" },
              { label: "Patient and booking" },
              { label: "Date", className: "hidden lg:table-cell" },
              { label: "Amount" },
              { label: "Status", className: "hidden sm:table-cell" },
            ]}
          >
            {rows.map((payment) => (
              <tr key={payment._id}>
                <td className="hidden md:table-cell">
                  {payment.transactionId ? (
                    <>
                      <p className="wrap-anywhere tabular-nums">{payment.transactionId}</p>
                      <p className="mt-0.5 text-muted-foreground">{payment.method}</p>
                    </>
                  ) : (
                    <span className="text-muted-foreground">Not paid yet</span>
                  )}
                </td>
                <td>
                  <p className="font-medium">{payment.patientName}</p>
                  <p className="mt-0.5 text-muted-foreground">
                    {bookingNumber(payment.appointmentId)}, {payment.doctorName}
                  </p>
                  {payment.transactionId && (
                    <p className="mt-0.5 wrap-anywhere text-muted-foreground tabular-nums md:hidden">
                      {payment.transactionId}
                    </p>
                  )}
                  <p className="mt-0.5 text-muted-foreground lg:hidden">
                    {formatDate(payment.createdAt)}, {formatTime(payment.createdAt)}
                  </p>
                </td>
                <td className="hidden lg:table-cell">
                  <p>{formatDate(payment.createdAt)}</p>
                  <p className="mt-0.5 text-muted-foreground">{formatTime(payment.createdAt)}</p>
                </td>
                <td>
                  <p className="font-medium tabular-nums">{formatFee(payment.amount)}</p>
                  <div className="mt-1 sm:hidden">
                    <StatusBadge status={payment.status} />
                  </div>
                </td>
                <td className="hidden sm:table-cell">
                  <StatusBadge status={payment.status} />
                </td>
              </tr>
            ))}
          </DataTable>
          <p className="mt-4 text-sm text-muted-foreground">
            {formatFee(received)} received in this list{totalPages > 1 && ", on all pages"}.
          </p>
        </>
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
