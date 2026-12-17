"use client";

import Link from "next/link";
import { ArrowUpRight, Eye, Users } from "lucide-react";
import { useTraffic } from "./TrafficProvider";

export function AnalyticsPill() {
  const totals = useTraffic()?.totals;
  return (
    <Link
      href="/analytics"
      className="text-muted-foreground hover:text-foreground inline-flex min-h-11 w-fit flex-wrap items-center gap-x-3 text-xs tabular-nums transition-colors"
    >
      {totals ? (
        <>
          <span className="sr-only">Site analytics, all time. </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-3.5" aria-hidden />
            {totals.visitors.toLocaleString("en-US")}{" "}
            {totals.visitors === 1 ? "visitor" : "visitors"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Eye className="size-3.5" aria-hidden />
            {totals.pageviews.toLocaleString("en-US")}{" "}
            {totals.pageviews === 1 ? "view" : "views"}
          </span>
        </>
      ) : (
        "Site analytics"
      )}
      <ArrowUpRight className="size-3" aria-hidden />
    </Link>
  );
}
