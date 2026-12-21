import { BarChart } from "@/components/dashboard/bar-chart";
import { formatFee } from "@/lib/format";
import type { MonthlyStat } from "@/types";

/** Money per month as a chart, with the same numbers in a table. The last month is still running. */
export function MonthlyChart({
  title,
  valueLabel,
  months,
}: {
  title: string;
  valueLabel: string;
  months: MonthlyStat[];
}) {
  const last = months.length - 1;

  return (
    <section
      className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6"
      aria-labelledby="monthly-chart"
    >
      <h2 id="monthly-chart" className="text-lg font-semibold">
        {title}
      </h2>
      <p className="mt-1 mb-8 text-sm text-muted-foreground">
        In taka. {months[last].month} isn&apos;t finished yet.
      </p>
      <BarChart
        label={title}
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
                {valueLabel}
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
  );
}
