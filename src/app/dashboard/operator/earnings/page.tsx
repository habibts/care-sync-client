import type { Metadata } from "next";
import { Star } from "lucide-react";
import { BarChart } from "@/components/dashboard/bar-chart";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { currentDoctor, getMonthlyStats, ratingCounts } from "@/data/sample-doctor-dashboard";
import { getDoctorReviews } from "@/data/sample-doctor-profile";
import { formatDate, formatFee } from "@/lib/format";

export const metadata: Metadata = { title: "Earnings" };

export default function EarningsPage() {
  const months = getMonthlyStats();
  const last = months.length - 1;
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

        <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6" aria-labelledby="monthly">
          <h2 id="monthly" className="text-lg font-semibold">
            Earnings by month
          </h2>
          <p className="mt-1 mb-8 text-sm text-muted-foreground">
            In taka. {months[last].month} isn&apos;t finished yet.
          </p>
          <BarChart
            label="Earnings by month"
            items={months.map((m) => ({
              label: m.month,
              value: m.revenue,
              valueText: formatFee(m.revenue),
              note: `${m.appointments} appointments`,
            }))}
          />

          <details className="mt-6 border-t pt-4">
            <summary className="w-fit cursor-pointer text-sm font-medium text-primary hover:underline">
              Show as a table
            </summary>
            <table className="mt-3 w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th scope="col" className="py-2 font-medium">
                    Month
                  </th>
                  <th scope="col" className="py-2 text-right font-medium">
                    Appointments
                  </th>
                  <th scope="col" className="py-2 text-right font-medium">
                    Earned
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y tabular-nums">
                {months.map((m, index) => (
                  <tr key={m.month}>
                    <th scope="row" className="py-2 text-left font-medium">
                      {m.month}
                      {index === last && " so far"}
                    </th>
                    <td className="py-2 text-right">{m.appointments}</td>
                    <td className="py-2 text-right">{formatFee(m.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6" aria-labelledby="feedback">
          <h2 id="feedback" className="text-lg font-semibold">
            Patient feedback
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {avgRating} out of 5, from {reviewCount} reviews
          </p>
          <ul className="mt-5 grid max-w-md gap-2.5">
            {ratingCounts.map(({ stars, count }) => (
              <li key={stars} className="flex items-center gap-3 text-sm">
                <span className="w-14 shrink-0">{stars === 1 ? "1 star" : `${stars} stars`}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-chart-1/15" aria-hidden="true">
                  <span
                    className="block h-full rounded-full bg-chart-1"
                    style={{ width: `${(count / reviewCount) * 100}%` }}
                  />
                </span>
                <span className="w-9 shrink-0 text-right tabular-nums">{count}</span>
              </li>
            ))}
          </ul>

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
