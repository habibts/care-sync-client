import type { Metadata } from "next";
import { UnfinishedPayment } from "@/components/payment/unfinished-payment";

export const metadata: Metadata = { title: "Payment Failed" };

/** The success page leads here when Stripe says the payment isn't done. */
export default async function PaymentFailPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { appointment } = await searchParams;
  return (
    <UnfinishedPayment
      title="The payment didn&apos;t go through"
      path="/payment/fail"
      appointmentId={appointment}
    />
  );
}
