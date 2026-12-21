import type { Metadata } from "next";
import { Star } from "lucide-react";
import { BarList } from "@/components/dashboard/bar-list";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { MonthlyChart } from "@/components/dashboard/monthly-chart";
import { currentDoctor, getMonthlyStats, ratingCounts } from "@/data/sample-doctor-dashboard";
import { getDoctorReviews } from "@/data/sample-doctor-profile";
import { formatDate, formatFee } from "@/lib/format";

export const metadata: Metadata = { title: "Earnings" };

export default function EarningsPage() {
  const months = getMonthlyStats();
  const totalRevenue = months.reduce((sum, m) => sum + m.revenue, 0);
  const totalAppointments = months.reduce((sum, m) => sum + m.appointments, 0);
  const { avgRating, reviewCount } = currentDoctor;

  const numbers = [
    { label: "Earned", value: formatFee(totalRevenue) },
    { label: "Appointments", value: totalAppointments },
    { label: "Rating, all time", value: `${avgRating} / 5` },
  ];

  return (
    <>
      <DashboardHeading title="Earnings" description="The last six months, including this one." />

      <div className="grid gap-5">
        <dl className="grid grid-cols-3 divide-x rounded-2xl border bg-card shadow-sm">
          {numbers.map((item) => (
            <div key={item.label} className="flex flex-col-reverse justify-end px-3 py-5 sm:px-6">
              <dt className="mt-1 text-sm text-muted-foreground">{item.label}</dt>
              <dd className="font-heading text-xl font-bold sm:text-3xl">{item.value}</dd>
            </div>
          ))}
        </dl>

        <MonthlyChart title="Earnings by month" valueLabel="Earned" months={months} />

        <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6" aria-labelledby="feedback">
          <h2 id="feedback" className="text-lg font-semibold">
            Patient feedback
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {avgRating} out of 5, from {reviewCount} reviews
          </p>
          <div className="mt-5 max-w-md">
            <BarList
              items={ratingCounts.map(({ stars, count }) => ({
                label: stars === 1 ? "1 star" : `${stars} stars`,
                count,
              }))}
              full={reviewCount}
              labelClassName="w-14"
            />
          </div>

          <h3 className="mt-8 font-semibold">Latest reviews</h3>
          <ul className="mt-2 divide-y">
            {getDoctorReviews(currentDoctor)
              .slice(0, 3)
              .map((review) => (
                <li key={review._id} className="py-4 last:pb-0">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span className="font-medium">{review.patientName}</span>
                    <span className="flex items-center gap-1">
                      <Star className="size-4 fill-highlight text-highlight" aria-hidden="true" />
                      {review.rating}
                      <span className="sr-only"> out of 5</span>
                    </span>
                    <span className="text-muted-foreground">{formatDate(review.date)}</span>
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {review.comment}
                  </p>
                </li>
              ))}
          </ul>
        </section>
      </div>
    </>
  );
}
