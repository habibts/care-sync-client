import type { Metadata } from "next";
import { UnfinishedPayment } from "@/components/payment/unfinished-payment";

export const metadata: Metadata = { title: "Payment Cancelled" };

/** Stripe leads here when the patient goes back without paying. */
export default async function PaymentCancelPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { appointment } = await searchParams;
  return (
    <UnfinishedPayment
      title="You left before paying"
      path="/payment/cancel"
      appointmentId={appointment}
    />
  );
}
