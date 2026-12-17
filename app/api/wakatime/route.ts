import { connection, NextResponse } from "next/server";

import {
  summarizeWeek,
  validSeconds,
  wakaTimeProfile,
  weekDates,
} from "@/lib/stats/wakatimeStats";
import type { WakaTimeData } from "@/types/wakatime";

const WAKATIME_API = "https://wakatime.com/api/v1/users";
const timezone = process.env.WAKATIME_TIMEZONE || "Asia/Kolkata";
const localDate = new Intl.DateTimeFormat("sv-SE", { timeZone: timezone });

async function request(path: string, token?: string) {
  const response = await fetch(`${WAKATIME_API}/${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });
  if (response.status !== 200) return null;
  return (await response.json()).data;
}

async function loadCodingTime(today: string): Promise<WakaTimeData | null> {
  const token = process.env.WAKATIME_OAUTH_TOKEN?.trim();
  if (token) {
    const dates = weekDates(today);
    const query = new URLSearchParams({
      start: dates[0],
      end: today,
      timezone,
    });
    const days = await request(`current/summaries?${query}`, token).catch(
      () => null,
    );
    if (Array.isArray(days)) {
      // Never expose projects, individual heartbeats, or the raw summaries.
      const totals = summarizeWeek(days, dates);
      if (totals) return totals;
    }
  }

  // The public feed normally covers the seven completed days before today.
  const stats = await request(`${wakaTimeProfile}/stats/last_7_days`);
  if (
    stats?.is_coding_activity_visible !== true ||
    !validSeconds(stats.total_seconds)
  )
    return null;
  return {
    todaySeconds: null,
    weekSeconds: Math.floor(stats.total_seconds),
    weekIncludesToday: stats.is_including_today === true,
  };
}

// Share one request across simultaneous visitors. Always start a new report
// after midnight, even if the previous day's response was just fetched.
let cache:
  | { day: string; expires: number; report: Promise<WakaTimeData | null> }
  | undefined;

export async function GET() {
  await connection();
  const now = Date.now();
  const day = localDate.format(now);
  if (!cache || cache.day !== day || now >= cache.expires) {
    cache = {
      day,
      expires: now + 45_000,
      report: loadCodingTime(day).catch(() => null),
    };
  }
  return NextResponse.json(await cache.report, {
    headers: { "Cache-Control": "no-store" },
  });
}
