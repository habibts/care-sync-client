/** An ISO date-time `days` from today at `time` ("18:00"), Bangladesh time. For sample data only. */
export function fromToday(days: number, time: string) {
  const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toLocaleDateString("en-CA", {
    timeZone: "Asia/Dhaka",
  });
  return `${date}T${time}:00+06:00`;
}
