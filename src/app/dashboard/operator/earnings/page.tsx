import type { Metadata } from "next";
import { CalendarCheck, Star, Wallet } from "lucide-react";
import { BarList } from "@/components/dashboard/bar-list";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { MonthlyChart } from "@/components/dashboard/monthly-chart";
import { StatCards } from "@/components/dashboard/stat-cards";
import { Stars } from "@/components/shared/rating";
import { currentDoctor, getMonthlyStats, ratingCounts } from "@/data/sample-doctor-dashboard";
import { getDoctorReviews } from "@/data/sample-doctor-profile";
import { formatDate, formatFee } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Earnings" };

export default async function EarningsPage() {
  await requireUser("operator");
  const months = getMonthlyStats();
  const totalRevenue = months.reduce((sum, m) => sum + m.revenue, 0);
  const totalAppointments = months.reduce((sum, m) => sum + m.appointments, 0);
  const { avgRating, reviewCount } = currentDoctor;

  const numbers = [
    { icon: <Wallet />, hue: 72, label: "Earned", value: formatFee(totalRevenue) },
    { icon: <CalendarCheck />, hue: 200, label: "Appointments", value: totalAppointments },
    { icon: <Star />, hue: 45, label: "Rating, all time", value: `${avgRating} / 5` },
  ];

  return (
    <>
      <DashboardHeading title="Earnings" description="The last six months, including this one." />

      <div className="grid gap-6">
        <StatCards stats={numbers} />

        <MonthlyChart title="Earnings by month" valueLabel="Earned" months={months} />

        <section aria-labelledby="feedback" className="surface p-5 sm:p-6">
          <h2 id="feedback" className="text-xl">
            Patient feedback
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {avgRating} out of 5, from {reviewCount} reviews
          </p>
          <div className="mt-5 grid items-start gap-x-14 gap-y-8 xl:grid-cols-[1fr_1.4fr]">
            <BarList
              items={ratingCounts.map(({ stars, count }) => ({
                label: stars === 1 ? "1 star" : `${stars} stars`,
                count,
              }))}
              full={reviewCount}
              labelClassName="w-14"
            />
            <div>
              <h3 className="sr-only">Latest reviews</h3>
              <ul className="space-y-6">
                {getDoctorReviews(currentDoctor)
                  .slice(0, 3)
                  .map((review) => (
                    <li key={review._id}>
                      <Stars rating={review.rating} />
                      <p className="mt-1.5 text-pretty">{review.comment}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {review.patientName}, {formatDate(review.date)}
                      </p>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
