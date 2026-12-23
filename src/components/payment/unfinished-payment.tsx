import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PayButton } from "@/components/dashboard/patient/pay-button";
import { PaymentMessage } from "@/components/payment/payment-message";
import { Button } from "@/components/ui/button";
import { getMyAppointment } from "@/lib/api";
import { formatFee, formatSlot, formatTime } from "@/lib/format";
import { requireUser } from "@/lib/session";

/** For a patient who comes back from Stripe without paying: what happens now, and a way to try again. */
export async function UnfinishedPayment({
  title,
  path,
  appointmentId,
}: {
  title: string;
  path: string;
  appointmentId?: string | string[];
}) {
  if (typeof appointmentId !== "string") notFound();
  await requireUser("patient", `${path}?appointment=${encodeURIComponent(appointmentId)}`);
  const appointment = await getMyAppointment(appointmentId);
  if (!appointment) notFound();

  const { _id, doctor, startsAt, status, fee, payBefore } = appointment;
  if (status === "cancelled") {
    return (
      <PaymentMessage
        title="This appointment is cancelled"
        text={`${formatSlot(startsAt)} with ${doctor.name} wasn't paid in time, or you cancelled it. You can choose a new time.`}
      >
        <Button size="lg" asChild>
          <Link href={`/doctors/${doctor._id}#book`}>Choose a new time</Link>
        </Button>
      </PaymentMessage>
    );
  }
  // Paid after all, for example in another tab
  if (status !== "pending") redirect(`/dashboard/patient/appointments/${_id}`);

  return (
    <PaymentMessage
      title={title}
      text={`Your appointment with ${doctor.name} isn't confirmed yet. We keep ${formatSlot(startsAt)} for you${payBefore ? ` until ${formatTime(payBefore)}` : ""}.`}
    >
      <PayButton appointmentId={_id} amountLabel={formatFee(fee)} size="lg" />
      <Button variant="outline" size="lg" asChild>
        <Link href="/dashboard/patient/appointments">My appointments</Link>
      </Button>
    </PaymentMessage>
  );
}
