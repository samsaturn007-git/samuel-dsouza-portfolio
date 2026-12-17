"use client";

import { useCallback, useEffect, useRef } from "react";

import { useTheme } from "next-themes";

import { Eye, Users } from "lucide-react";
import { useTraffic } from "@/components/analytics/TrafficProvider";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Container } from "../common/Container";

type RGBA = [number, number, number, number];

type Palette = {
  visitors: { bright: RGBA; dim: RGBA };
  views: { bright: RGBA; dim: RGBA };
  dotStroke: string;
  cursor: string;
};

// bright = hovered section, dim = the rest of the line
const PALETTES: Record<"light" | "dark", Palette> = {
  dark: {
    visitors: { bright: [22, 131, 232, 1], dim: [239, 246, 255, 0.5] },
    views: { bright: [255, 255, 255, 1], dim: [255, 255, 255, 0.25] },
    dotStroke: "#0a0a0a",
    cursor: "#52525b",
  },
  light: {
    visitors: { bright: [22, 131, 232, 1], dim: [22, 131, 232, 0.25] },
    views: { bright: [24, 24, 27, 1], dim: [24, 24, 27, 0.2] },
    dotStroke: "#ffffff",
    cursor: "#d4d4d8",
  },
};

const STOP_COUNT = 6;
const EASE_POSITION = 0.18; // higher = snappier slide between days
const EASE_STRENGTH = 0.14; // higher = faster fade in/out of the dimming

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

const toCss = (c: RGBA) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${c[3]})`;

const lerpColor = (a: RGBA, b: RGBA, t: number) =>
  `rgba(${Math.round(a[0] + (b[0] - a[0]) * t)}, ${Math.round(
    a[1] + (b[1] - a[1]) * t,
  )}, ${Math.round(a[2] + (b[2] - a[2]) * t)}, ${(
    a[3] +
    (b[3] - a[3]) * t
  ).toFixed(3)})`;

type TooltipEntry = { dataKey?: string | number; value?: number };

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  const visitors =
    payload.find((item) => item.dataKey === "visitors")?.value ?? 0;
  const views =
    payload.find((item) => item.dataKey === "pageviews")?.value ?? 0;

  return (
    <div className="rounded-full bg-zinc-900 px-3 py-1.5 text-[11px] font-medium whitespace-nowrap text-white shadow-lg dark:bg-white dark:text-zinc-800">
      {visitors.toLocaleString()} visitors · {views.toLocaleString()} views,{" "}
      {label}
    </div>
  );
}

export default function InsightsCard() {
  const { resolvedTheme } = useTheme();
  const palette = PALETTES[resolvedTheme === "light" ? "light" : "dark"];

  const data = useTraffic();
  const loading = data === undefined;
  const error =
    data === null ? "Traffic counts are temporarily unavailable." : null;

  // --- Smooth highlight state (kept in refs so hover never re-renders) ---
  const visitorsStops = useRef<(SVGStopElement | null)[]>([]);
  const viewsStops = useRef<(SVGStopElement | null)[]>([]);
  const centerRef = useRef(0);
  const strengthRef = useRef(0);
  const targetCenterRef = useRef(0);
  const targetStrengthRef = useRef(0);
  const countRef = useRef(0);
  const paletteRef = useRef<Palette>(palette);
  const rafRef = useRef<number | null>(null);

  const chartData = data?.chart ?? [];

  useEffect(() => {
    countRef.current = data?.chart.length ?? 0;
  }, [data]);

  // Write the current center/strength into the gradient stops.
  const applyGradient = useCallback(() => {
    const n = countRef.current;
    if (n < 2) return;

    const step = 1 / (n - 1);
    const half = step * 0.5;
    const feather = step * 0.2;
    const c = centerRef.current;
    const s = strengthRef.current;

    const offsets = [
      0,
      clamp01(c - half - feather),
      clamp01(c - half),
      clamp01(c + half),
      clamp01(c + half + feather),
      1,
    ];

    (["visitors", "views"] as const).forEach((key) => {
      const stops =
        key === "visitors" ? visitorsStops.current : viewsStops.current;
      const { bright, dim } = paletteRef.current[key];
      const outside = lerpColor(bright, dim, s); // s = 0 -> no dimming
      const inside = toCss(bright);
      const colors = [outside, outside, inside, inside, outside, outside];

      stops.forEach((stop, i) => {
        if (!stop) return;
        stop.setAttribute("offset", String(offsets[i]));
        stop.setAttribute("stop-color", colors[i]);
      });
    });
  }, []);

  const animate = useCallback(
    function tick() {
      const dc = targetCenterRef.current - centerRef.current;
      const ds = targetStrengthRef.current - strengthRef.current;

      centerRef.current += dc * EASE_POSITION;
      strengthRef.current += ds * EASE_STRENGTH;

      const settled = Math.abs(dc) < 0.0005 && Math.abs(ds) < 0.005;

      if (settled) {
        centerRef.current = targetCenterRef.current;
        strengthRef.current = targetStrengthRef.current;
        applyGradient();
        rafRef.current = null;
        return;
      }

      applyGradient();
      rafRef.current = requestAnimationFrame(tick);
    },
    [applyGradient],
  );

  const startAnimation = useCallback(() => {
    if (rafRef.current == null) {
      rafRef.current = requestAnimationFrame(animate);
    }
  }, [animate]);

  // Theme changed: swap palette and repaint the gradient immediately.
  useEffect(() => {
    paletteRef.current = palette;
    applyGradient();
  }, [palette, applyGradient]);

  useEffect(() => {
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = (state: {
    activeTooltipIndex?: number | string | null;
  }) => {
    const i = Number(state?.activeTooltipIndex);
    const n = countRef.current;
    if (!Number.isFinite(i) || n < 2) return;

    const target = i / (n - 1);

    // Entering the chart: start at the hovered day instead of sweeping in.
    if (targetStrengthRef.current === 0) {
      centerRef.current = target;
    }

    targetCenterRef.current = target;
    targetStrengthRef.current = 1;
    startAnimation();
  };

  const handleMouseLeave = () => {
    targetStrengthRef.current = 0;
    startAnimation();
  };

  const since =
    data &&
    new Date(data.since).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
  const metrics = [
    { key: "visitors", label: "Visitors", icon: Users },
    { key: "pageviews", label: "Page views", icon: Eye },
  ] as const;
  const today = chartData.at(-1);
  // A gradient can't render on a perfectly flat line (zero-height bounding box).
  const visitorsVary = new Set(chartData.map((d) => d.visitors)).size > 1;
  const viewsVary = new Set(chartData.map((d) => d.pageviews)).size > 1;

  const renderStops = (key: "visitors" | "views", color: RGBA) =>
    Array.from({ length: STOP_COUNT }, (_, i) => (
      <stop
        key={i}
        ref={(el) => {
          const list = key === "visitors" ? visitorsStops : viewsStops;
          list.current[i] = el;
        }}
        offset={i === STOP_COUNT - 1 ? 1 : 0}
        stopColor={toCss(color)}
      />
    ));

  return (
    <Container className="mb-10 mt-6 w-full overflow-hidden rounded-2xl border border-border bg-background/90 text-foreground">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-6">
        <h2 className="text-sm font-semibold">Total traffic</h2>
        {since && (
          <span className="text-xs text-muted-foreground">Since {since}</span>
        )}
      </div>
      <dl className="grid grid-cols-2 divide-x divide-border border-b border-border">
        {metrics.map(({ key, label, icon: Icon }) => (
          <div key={key} className="min-w-0 px-4 py-5 sm:px-6">
            <dt className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
              <Icon className="size-4" aria-hidden />
              {label}
            </dt>
            <dd className="text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
              {data ? data.totals[key].toLocaleString("en-US") : "—"}
            </dd>
            {today && (
              <dd className="mt-1.5 text-xs tabular-nums text-muted-foreground">
                {today[key].toLocaleString("en-US")} today
              </dd>
            )}
          </div>
        ))}
      </dl>
      <div className="relative px-4 pt-4 pb-4 sm:px-6">
        <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <h3 className="mr-auto text-sm text-foreground font-medium">
            Last 7 days
          </h3>
          <div className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 rounded-full bg-blue-500" />
            Visitors
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 rounded-full bg-foreground" />
            Views
          </div>
        </div>

        {error ? (
          <div className="flex h-36 items-center justify-center text-sm text-rose-600 dark:text-rose-400">
            {error}
          </div>
        ) : loading ? (
          <div className="flex h-36 items-center justify-center text-sm text-zinc-500">
            Loading analytics...
          </div>
        ) : chartData.length === 0 ? (
          <div className="flex h-36 items-center justify-center text-sm text-zinc-500">
            No analytics data available.
          </div>
        ) : (
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 18, right: 14, left: 14, bottom: 0 }}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
              >
                <defs>
                  <linearGradient
                    id="visitorsHighlight"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                  >
                    {renderStops("visitors", palette.visitors.bright)}
                  </linearGradient>
                  <linearGradient
                    id="viewsHighlight"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                  >
                    {renderStops("views", palette.views.bright)}
                  </linearGradient>
                </defs>

                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickMargin={10}
                />
                <YAxis hide domain={[0, "auto"]} />

                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ stroke: palette.cursor, strokeWidth: 1 }}
                  wrapperStyle={{ outline: "none", zIndex: 10 }}
                  isAnimationActive
                  animationDuration={200}
                  animationEasing="ease-out"
                />

                {/* Views */}
                <Line
                  type="monotone"
                  dataKey="pageviews"
                  stroke={
                    viewsVary
                      ? "url(#viewsHighlight)"
                      : toCss(palette.views.bright)
                  }
                  strokeWidth={2}
                  dot={false}
                  activeDot={{
                    r: 5,
                    fill: toCss(palette.views.bright),
                    stroke: palette.dotStroke,
                    strokeWidth: 2,
                  }}
                  animationDuration={700}
                />

                {/* Visitors */}
                <Line
                  type="monotone"
                  dataKey="visitors"
                  stroke={
                    visitorsVary
                      ? "url(#visitorsHighlight)"
                      : toCss(palette.visitors.bright)
                  }
                  strokeWidth={2}
                  dot={false}
                  activeDot={{
                    r: 5,
                    fill: toCss(palette.visitors.bright),
                    stroke: palette.dotStroke,
                    strokeWidth: 2,
                  }}
                  animationDuration={700}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Each browser counts once toward total visitors. Each page opened or
          reloaded counts as a view. Daily counts reset at midnight IST.
        </p>
      </div>
    </Container>
  );
}
