import type { WakaTimeData } from "@/types/wakatime";

// Public profile ID, independent of the write-only plugin API key.
export const wakaTimeProfile = "9ffe8a58-57ce-4e97-a113-74a5b7152d8b";

export function formatDuration(seconds: number): string {
  if (seconds < 60) return seconds > 0 ? "<1 min" : "0 min";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return [hours && `${hours}h`, minutes && `${minutes}m`]
    .filter(Boolean)
    .join(" ");
}

export function validSeconds(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

type DailySummary = {
  range?: { date?: string };
  grand_total?: { total_seconds?: number };
};

// Do calendar arithmetic on date-only strings so the server's own timezone
// cannot change the dates requested from WakaTime.
export function weekDates(today: string): string[] {
  const date = new Date(today);
  date.setUTCDate(date.getUTCDate() - 6);
  return Array.from({ length: 7 }, () => {
    const day = date.toISOString().slice(0, 10);
    date.setUTCDate(date.getUTCDate() + 1);
    return day;
  });
}

export function summarizeWeek(
  days: DailySummary[],
  dates: string[],
): WakaTimeData | null {
  const totals = new Map(
    days.map((day) => [day.range?.date, day.grand_total?.total_seconds]),
  );
  const seconds = dates.map((date) => totals.get(date));
  const today = seconds.at(-1);
  if (!validSeconds(today)) return null;

  return {
    todaySeconds: Math.floor(today),
    weekSeconds: seconds.every(validSeconds)
      ? Math.floor(seconds.reduce((sum, value) => sum + value, 0))
      : null,
    weekIncludesToday: true,
  };
}
