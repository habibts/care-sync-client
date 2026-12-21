import type { Metadata } from "next";
import Link from "next/link";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { getMyPayments } from "@/data/sample-patient";
import { formatDate, formatFee } from "@/lib/format";

export const metadata: Metadata = { title: "Payment History" };

export default function PaymentsPage() {
  const payments = getMyPayments();
  const totalPaid = payments
    .filter((payment) => payment.status === "paid")
    .reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <>
      <DashboardHeading
        title="Payment history"
        description={`You've paid ${formatFee(totalPaid)} in total.`}
      />
      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50 text-muted-foreground">
            <tr className="[&>th]:px-4 [&>th]:py-3 [&>th]:font-medium sm:[&>th]:px-5">
              <th scope="col">Appointment</th>
              <th scope="col" className="hidden md:table-cell">
                Transaction
              </th>
              <th scope="col">Amount</th>
              <th scope="col" className="hidden sm:table-cell">
                Status
              </th>
              <th scope="col">
                <span className="sr-only">Action</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {payments.map((payment) => (
              <tr key={payment._id} className="[&>td]:px-4 [&>td]:py-4 sm:[&>td]:px-5">
                <td>
                  <p className="font-medium">{payment.appointment.doctor.name}</p>
                  <p className="mt-0.5 text-muted-foreground">{formatDate(payment.createdAt)}</p>
                </td>
                <td className="hidden md:table-cell">
                  {payment.transactionId ? (
                    <>
                      <p className="font-mono text-xs">{payment.transactionId}</p>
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
                        aria-label={`Receipt for ${payment.appointment.doctor.name}, ${formatDate(payment.createdAt)}`}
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
          </tbody>
        </table>
      </div>
    </>
  );
}
