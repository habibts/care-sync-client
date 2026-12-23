import type { Metadata } from "next";
import { CalendarCheck, Star, Wallet } from "lucide-react";
import { BarList } from "@/components/dashboard/bar-list";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { MonthlyChart } from "@/components/dashboard/monthly-chart";
import { StatCards } from "@/components/dashboard/stat-cards";
import { Stars } from "@/components/shared/rating";
import { getApprovedDoctor, getDoctorReviews, getMyNumbers } from "@/lib/api";
import { formatDate, formatFee } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Earnings" };

export default async function EarningsPage() {
  await requireUser("operator");
  const doctor = await getApprovedDoctor();
  if (!doctor) return null;

  const [numbers, reviews] = await Promise.all([getMyNumbers(), getDoctorReviews(doctor._id)]);
  const { totalRevenue, totalAppointments, months, ratings, profile } = numbers;

  const cards = [
    { icon: <Wallet />, hue: 72, label: "Earned", value: formatFee(totalRevenue) },
    { icon: <CalendarCheck />, hue: 200, label: "Paid appointments", value: totalAppointments },
    {
      icon: <Star />,
      hue: 45,
      label: "Rating on your profile",
      value: profile.reviewCount > 0 ? `${profile.avgRating} / 5` : "None yet",
    },
  ];

  return (
    <>
      <DashboardHeading title="Earnings" description="Everything patients have paid for on CareSync. The chart shows the last six months." />

      <div className="grid gap-6">
        <StatCards stats={cards} />

        <MonthlyChart title="Earnings by month" valueLabel="Earned" months={months} />

        <section aria-labelledby="feedback" className="surface p-5 sm:p-6">
          <h2 id="feedback" className="text-xl">
            Patient feedback
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {ratings.count > 0
              ? `${ratings.average} out of 5, from ${ratings.count} ${ratings.count === 1 ? "review" : "reviews"} on CareSync`
              : "No reviews on CareSync yet. Patients can write one after their visit."}
          </p>
          {ratings.count > 0 && (
            <div className="mt-5 grid items-start gap-x-14 gap-y-8 xl:grid-cols-[1fr_1.4fr]">
              <BarList
                items={ratings.stars.map(({ stars, count }) => ({
                  label: stars === 1 ? "1 star" : `${stars} stars`,
                  count,
                }))}
                full={ratings.count}
                labelClassName="w-14"
              />
              <div>
                <h3 className="sr-only">Latest reviews</h3>
                <ul className="space-y-6">
                  {reviews.slice(0, 3).map((review) => (
                    <li key={review._id}>
                      <Stars rating={review.rating} />
                      <p className="mt-1.5 text-pretty wrap-anywhere">{review.comment}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {review.patientName}, {formatDate(review.date)}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
