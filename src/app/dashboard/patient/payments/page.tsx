import type { Metadata } from "next";
import Link from "next/link";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { DataTable } from "@/components/dashboard/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { getMyPayments } from "@/lib/api";
import { formatDate, formatFee } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Payment History" };

export default async function PaymentsPage() {
  await requireUser("patient");
  const payments = await getMyPayments();
  const totalPaid = payments
    .filter((payment) => payment.status === "paid")
    .reduce((sum, payment) => sum + payment.amount, 0);

  if (payments.length === 0) {
    return (
      <>
        <DashboardHeading title="Payment history" />
        <EmptyState
          title="You have no payments yet."
          description="When you book a visit, its payment and receipt appear here."
        >
          <Button asChild>
            <Link href="/doctors">Find a specialist</Link>
          </Button>
        </EmptyState>
      </>
    );
  }

  return (
    <>
      <DashboardHeading
        title="Payment history"
        description={`You've paid ${formatFee(totalPaid)} in total.`}
      />
      <DataTable
        headings={[
          { label: "Appointment" },
          { label: "Transaction", className: "hidden md:table-cell" },
          { label: "Amount" },
          { label: "Status", className: "hidden sm:table-cell" },
          { label: "Action", srOnly: true },
        ]}
      >
        {payments.map((payment) => (
          <tr key={payment._id}>
            <td>
              <p className="font-medium">{payment.appointment.doctor.name}</p>
              <p className="mt-0.5 text-muted-foreground">{formatDate(payment.paidAt ?? payment.createdAt)}</p>
            </td>
            <td className="hidden md:table-cell">
              {payment.transactionId ? (
                <>
                  <p className="text-sm wrap-anywhere tabular-nums">{payment.transactionId}</p>
                  <p className="mt-0.5 text-muted-foreground">{payment.method}</p>
                </>
              ) : (
                <span className="text-muted-foreground">Not paid yet</span>
              )}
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
            <td className="text-right">
              <Button variant="outline" size="sm" asChild>
                {payment.status === "paid" ? (
                  <Link
                    href={`/dashboard/patient/payments/${payment._id}`}
                    aria-label={`Receipt for ${payment.appointment.doctor.name}, ${formatDate(payment.paidAt ?? payment.createdAt)}`}
                  >
                    Receipt
                  </Link>
                ) : (
                  <Link
                    href="/dashboard/patient/appointments?view=upcoming"
                    aria-label={`Pay for ${payment.appointment.doctor.name}`}
                  >
                    Pay
                  </Link>
                )}
              </Button>
            </td>
          </tr>
        ))}
      </DataTable>
    </>
  );
}
