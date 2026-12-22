import type { Metadata } from "next";
import { TableToolbar } from "@/components/dashboard/admin/table-toolbar";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { DataTable } from "@/components/dashboard/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { getAllPayments } from "@/data/sample-admin";
import { formatDate, formatFee, formatTime } from "@/lib/format";
import { matchesQuery, readTableQuery } from "@/lib/table-query";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "All Payments" };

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
  const { view, query } = readTableQuery(await searchParams, views);
  const payments = getAllPayments().filter(
    (p) =>
      (view === "all" || p.status === view) &&
      matchesQuery(query, p.transactionId, p.appointmentId, p.patientName, p.doctorName),
  );
  const received = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <>
      <DashboardHeading
        title="Payments"
        description="Every payment made through SSLCommerz, newest first."
      />
      <TableToolbar
        label="Filter payments"
        path="/dashboard/admin/payments"
        views={views}
        view={view}
        query={query}
        placeholder="Search name, booking or transaction"
      />
      {payments.length === 0 ? (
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
            {payments.map((payment) => (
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
                    {payment.appointmentId}, {payment.doctorName}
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
            {formatFee(received)} received in this list.
          </p>
        </>
      )}
    </>
  );
}
