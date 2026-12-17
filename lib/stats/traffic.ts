type Counts = { visitors: number; pageviews: number };

export type Traffic = {
  since: string;
  totals: Counts;
  days: Record<string, Counts>;
};

export type TrafficReport = {
  since: string;
  totals: Counts;
  chart: (Counts & { date: string; day: string })[];
};

const dayFormat = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Kolkata",
});
const weekday = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  timeZone: "UTC",
});
export const trafficDay = () => dayFormat.format(new Date());

export function emptyTraffic(today: string): Traffic {
  return { since: today, totals: { visitors: 0, pageviews: 0 }, days: {} };
}

function week(today: string) {
  const end = Date.parse(today);
  return Array.from({ length: 7 }, (_, i) =>
    new Date(end - (6 - i) * 86400000).toISOString().slice(0, 10),
  );
}

// Keep only rolling daily counts and cumulative totals. The last visit date
// stays with the browser, so the store needs no per-visitor records.
export function recordView(
  traffic: Traffic,
  today: string,
  lastVisit?: string,
) {
  const days = week(today);
  for (const date in traffic.days) {
    if (date < days[0]) delete traffic.days[date];
  }
  const daily = (traffic.days[today] ??= { visitors: 0, pageviews: 0 });
  traffic.totals.pageviews++;
  daily.pageviews++;
  if (!lastVisit) traffic.totals.visitors++;
  if (lastVisit !== today) daily.visitors++;
}

export function trafficReport(traffic: Traffic, today: string): TrafficReport {
  return {
    since: traffic.since,
    totals: traffic.totals,
    chart: week(today).map((date) => ({
      date,
      day: weekday.format(new Date(date)),
      visitors: traffic.days[date]?.visitors ?? 0,
      pageviews: traffic.days[date]?.pageviews ?? 0,
    })),
  };
}
