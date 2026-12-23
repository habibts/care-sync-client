import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PaymentMessage } from "@/components/payment/payment-message";
import { Button } from "@/components/ui/button";
import { confirmPayment, getMyAppointment } from "@/lib/api";
import { siteConfig } from "@/lib/constants";
import { formatFee, formatSlot } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Payment" };

/**
 * Stripe leads here after paying. Anyone can open this address, so it proves nothing:
 * the API asks Stripe before it confirms the appointment. Refreshing the page is safe.
 */
export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { session_id: sessionId } = await searchParams;
  if (typeof sessionId !== "string") notFound();
  const thisPage = `/payment/success?session_id=${encodeURIComponent(sessionId)}`;

  await requireUser("patient", thisPage); // the login may have run out while they were paying
  const payment = await confirmPayment(sessionId);
  if (!payment) notFound();

  if (payment === "unknown") {
    return (
      <PaymentMessage
        title="We're still checking your payment"
        text="Stripe hasn't answered us yet. Please don't pay again. Check once more in a minute."
      >
        <Button size="lg" asChild>
          {/* A normal link, so the browser really asks again */}
          <a href={thisPage}>Check again</a>
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link href="/dashboard/patient/appointments">My appointments</Link>
        </Button>
      </PaymentMessage>
    );
  }
  if (payment.status !== "paid") redirect(`/payment/fail?appointment=${payment.appointment}`);

  const appointment = await getMyAppointment(payment.appointment);
  if (!appointment) notFound();
  const { _id, doctor, startsAt, status } = appointment;
  const receipt = `/dashboard/patient/payments/${payment._id}`;

  // Very rare: the payment arrived after the time had gone back to other patients
  if (status === "cancelled") {
    return (
      <PaymentMessage
        title="You paid, but the time is gone"
        text={`We received ${formatFee(payment.amount)}, but ${formatSlot(startsAt)} with ${doctor.name} was already cancelled. Write to ${siteConfig.supportEmail} for a refund.`}
      >
        <Button size="lg" asChild>
          <Link href="/contact">Contact support</Link>
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link href={receipt}>View receipt</Link>
        </Button>
      </PaymentMessage>
    );
  }

  return (
    <PaymentMessage
      title="Your appointment is confirmed"
      text={`We received ${formatFee(payment.amount)}. ${doctor.name} sees you on ${formatSlot(startsAt)}, ${appointment.mode === "online" ? "online" : `at ${doctor.clinic.name}`}.`}
    >
      <Button size="lg" asChild>
        <Link href={`/dashboard/patient/appointments/${_id}`}>View appointment</Link>
      </Button>
      <Button variant="outline" size="lg" asChild>
        <Link href={receipt}>View receipt</Link>
      </Button>
    </PaymentMessage>
  );
}
