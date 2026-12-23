import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { PrintButton } from "@/components/dashboard/print-button";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { getMyPayment } from "@/lib/api";
import { siteConfig } from "@/lib/constants";
import { bookingNumber, formatDate, formatFee, formatSlot } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Payment Receipt" };

export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser("patient");
  const { id } = await params;
  const payment = await getMyPayment(id);
  if (payment?.status !== "paid") notFound(); // only paid ones have a receipt

  const { appointment } = payment;
  const { doctor } = appointment;
  const facts = [
    ["Billed to", `${user.name}, ${user.email}`],
    ["Paid on", formatDate(payment.paidAt ?? payment.createdAt)],
    ["Transaction ID", payment.transactionId],
    ["Payment method", payment.method],
    ["Doctor", `${doctor.name}, ${doctor.qualifications.join(", ")}`],
    ...(doctor.licenseNumber ? [["Doctor registration no.", doctor.licenseNumber]] : []),
    ["Appointment", `${bookingNumber(appointment._id)}, ${formatSlot(appointment.startsAt)}`],
    ["Clinic", `${doctor.clinic.name}, ${doctor.city}`],
  ];

  return (
    <>
      <Link
        href="/dashboard/patient/payments"
        className="mb-4 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-muted-foreground outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring print:hidden"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Payment history
      </Link>
      <DashboardHeading title={`Receipt ${bookingNumber(appointment._id)}`}>
        <Button size="lg" asChild>
          <a href={`/api/receipts/${payment._id}`} download>
            <Download aria-hidden="true" /> Download PDF
          </a>
        </Button>
        <PrintButton label="Print" variant="outline" />
      </DashboardHeading>

      <article className="max-w-3xl surface animate-enter p-6 sm:p-10 print:max-w-none print:border-0 print:p-0">
        <div className="flex items-start justify-between gap-4 border-b pb-5">
          <div>
            <p className="font-heading text-2xl font-bold">{siteConfig.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">{siteConfig.address}</p>
            <p className="text-sm text-muted-foreground">{siteConfig.supportEmail}</p>
          </div>
          <StatusBadge status={payment.status} />
        </div>

        <dl className="grid gap-x-8 gap-y-4 py-6 sm:grid-cols-2 print:grid-cols-2">
          {facts.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 font-medium wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>

        <table className="w-full border-t text-left">
          <caption className="sr-only">Fee breakdown</caption>
          <tbody>
            <tr>
              <th scope="row" className="py-4 font-normal">
                {doctor.department.name} consultation (
                {appointment.mode === "online" ? "online" : "in person"})
              </th>
              <td className="py-4 text-right tabular-nums">{formatFee(payment.amount)}</td>
            </tr>
            <tr className="border-t text-lg font-semibold">
              <th scope="row" className="pt-4">
                Total paid
              </th>
              <td className="pt-4 text-right tabular-nums">{formatFee(payment.amount)}</td>
            </tr>
          </tbody>
        </table>
      </article>
    </>
  );
}
