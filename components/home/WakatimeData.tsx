"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Clock3 } from "lucide-react";

import { formatDuration, wakaTimeProfile } from "@/lib/stats/wakatimeStats";
import type { WakaTimeData as CodingTime } from "@/types/wakatime";

const WakaTimeData = () => {
  const [data, setData] = useState<CodingTime | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let fetching = false;
    async function refresh() {
      if (document.hidden || fetching) return;
      fetching = true;
      try {
        const response = await fetch("/api/wakatime", {
          signal: controller.signal,
          cache: "no-store",
        });
        const report = response.ok ? await response.json() : null;
        if (!controller.signal.aborted) setData(report);
      } catch {
        if (!controller.signal.aborted) setData(null);
      } finally {
        fetching = false;
      }
    }

    void refresh();
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("online", refresh);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("online", refresh);
    };
  }, []);

  return (
    <a
      href={`https://wakatime.com/@${wakaTimeProfile}`}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex min-h-11 flex-col items-start justify-center gap-1.5 py-1 text-sm sm:flex-row sm:items-center sm:gap-3 md:-my-2.5"
    >
      <span className="inline-flex items-center gap-1.5 font-medium underline-offset-4 group-hover:underline">
        <Clock3 className="size-4" aria-hidden />
        WakaTime
        <ArrowUpRight className="size-3.5" aria-hidden />
      </span>
      {data && (
        <span
          className="text-muted-foreground inline-flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums"
          aria-live="polite"
          aria-atomic="true"
        >
          {data.todaySeconds !== null && (
            <span
              className="inline-flex items-center gap-1.5 whitespace-nowrap"
              title="Updates every minute"
            >
              Today{" "}
              <strong className="text-foreground font-semibold">
                {formatDuration(data.todaySeconds)}
              </strong>
            </span>
          )}
          {data.weekSeconds !== null && (
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              {data.weekIncludesToday ? "Last 7 days" : "Previous 7 days"}
              <strong className="text-foreground font-semibold">
                {formatDuration(data.weekSeconds)}
              </strong>
            </span>
          )}
        </span>
      )}
    </a>
  );
};

export { WakaTimeData };
