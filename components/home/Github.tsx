"use client";

import { type ReactElement, useEffect, useRef, useState } from "react";

import { useTheme } from "next-themes";
import Link from "next/link";

import { Star } from "lucide-react";

import { githubConfig } from "@/config/github";
import {
  ActivityCalendar,
  calculateGithubStats,
  type Contribution,
  filterLastYear,
} from "@/lib/github";
import { ArrowUpRight } from "@/svgs/essentials/ArrowUpRight";
import { Github as GithubSvg } from "@/svgs/socials/Github";

import { Container } from "../common/Container";
import { Heading } from "../common/Heading";
import { Button } from "../ui/button";
import { WakaTimeData } from "./WakatimeData";

const NEW_REPO_EMOJIS = [
  "💥",
  "🌟",
  "🍥",
  "🦀",
  "🌀",
  "🪸",
  "⚡",
  "🔥",
  "👾",
  "🚀",
  "🛸",
  "🎯",
  "💎",
  "🪐",
  "🎮",
  "☄️",
  "🤖",
];

const GAP = 3;
const blockSize = 25;
const MAX_REPOS_IN_TIP = 3;

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const pickEmoji = (key: string) => {
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return NEW_REPO_EMOJIS[hash % NEW_REPO_EMOJIS.length];
};

type GithubApiContribution = {
  date: string;
  count: number | string;
  intensity?: number | string;
  level?: number | string;
};

type GithubApiResponse = {
  contributions?: GithubApiContribution[];
};

type RepoInfo = { name: string; stars: number };
type RepoDay = { emoji: string; repos: RepoInfo[] };

type TooltipState = {
  date: string;
  count: number;
  repos: RepoInfo[];
  left: number;
  top: number;
};

const Github = () => {
  const { resolvedTheme } = useTheme();

  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [repoDays, setRepoDays] = useState<Record<string, RepoDay>>({});
  const wrapperRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const {
    githubLink: gitSrc,
    username,
    subtitle,
    loadingState,
    errorState,
  } = githubConfig;

  // Contributions
  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        setIsLoading(true);
        setHasError(false);

        const response = await fetch("/api/github");

        if (!response.ok) {
          throw new Error(`GitHub API returned: ${response.status}`);
        }

        const data: GithubApiResponse = await response.json();

        if (!Array.isArray(data.contributions)) {
          throw new Error("Invalid GitHub contributions response");
        }

        const valid = data.contributions
          .filter(
            (item) =>
              typeof item.date === "string" &&
              /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
              Number.isFinite(Number(item.count))
          )
          .map((item): Contribution => ({
            date: item.date,
            count: Number(item.count),
            level: Math.min(
              4,
              Math.max(0, Number(item.level ?? item.intensity ?? 0))
            ),
          }));

        if (!valid.length) {
          throw new Error("No valid GitHub contributions found");
        }

        const lastYear = filterLastYear(valid);

        if (!lastYear.length) {
          throw new Error("No GitHub contributions found for the last year");
        }

        if (!cancelled) {
          setContributions(lastYear);
        }
      } catch (error) {
        console.error("Failed to fetch GitHub contributions:", error);

        if (!cancelled) {
          setHasError(true);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, []);

  // New repo days
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/github/repos");
        if (!res.ok) return;

        const data: {
          repos?: { name: string; date: string; stars?: number }[];
        } = await res.json();

        const map: Record<string, RepoDay> = {};

        for (const repo of data.repos ?? []) {
          const day = map[repo.date] ?? {
            emoji: pickEmoji(repo.name),
            repos: [],
          };

          day.repos.push({ name: repo.name, stars: repo.stars ?? 0 });
          map[repo.date] = day;
        }

        if (!cancelled) setRepoDays(map);
      } catch {
        /* emojis are optional */
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // The calendar loads dynamically. Align to the latest week once its SVG has a width.
  useEffect(() => {
    const viewport = scrollRef.current;
    const chart = viewport?.firstElementChild;
    if (!viewport || !chart) return;
    const observer = new ResizeObserver(() => {
      if (!chart.querySelector("svg")) return;
      viewport.scrollLeft = viewport.scrollWidth - viewport.clientWidth;
      observer.disconnect();
    });
    observer.observe(chart);
    return () => observer.disconnect();
  }, [contributions, isLoading, hasError]);

  const stats = calculateGithubStats(contributions);

  const renderBlock = (block: ReactElement, activity: Contribution) => {
    const { x, y, width, height, rx } = block.props as {
      x: number | string;
      y: number | string;
      width: number | string;
      height: number | string;
      rx?: number | string;
    };

    const cx = Number(x) + Number(width) / 2;
    const cy = Number(y) + Number(height) / 2;

    const repoDay = repoDays[activity.date];
    const emoji = repoDay?.emoji;
    const label = emoji ?? (activity.count > 0 ? String(activity.count) : "");

    const fontSize = emoji
      ? Math.max(9, Math.round(blockSize * 0.62))
      : Math.round(blockSize * (label.length > 2 ? 0.44 : 0.56));

    const showTooltip = (e: React.MouseEvent<SVGGElement>) => {
      const wrapper = wrapperRef.current;
      if (!wrapper) return;

      const target = e.currentTarget.getBoundingClientRect();
      const box = wrapper.getBoundingClientRect();

      const rawLeft = target.left - box.left + target.width / 2;
      const half = Math.min(120, box.width / 2);
      const left = Math.max(half, Math.min(box.width - half, rawLeft));

      setTooltip({
        date: formatDate(activity.date),
        count: activity.count,
        repos: repoDay?.repos ?? [],
        left,
        top: target.top - box.top,
      });
    };

    return (
      <g
        className="group cursor-pointer"
        onMouseEnter={showTooltip}
        onMouseLeave={() => setTooltip(null)}
        onClick={showTooltip}
      >
        {emoji ? (
          <rect
            x={x}
            y={y}
            width={width}
            height={height}
            rx={rx}
            fill="transparent"
          />
        ) : (
          block
        )}

        {/* Hover border */}
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx={rx}
          fill="none"
          strokeWidth={1}
          className="stroke-transparent transition-colors duration-150 group-hover:stroke-neutral-900 dark:group-hover:stroke-white"
          style={{ pointerEvents: "none" }}
        />

        {/* Number or new repo emoji */}
        {label && (
          <text
            x={cx}
            y={cy}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fontSize}
            fontWeight={700}
            fill={(resolvedTheme === "dark" ? activity.level >= 3 : activity.level <= 3) ? "#061226" : "#ffffff"}
            style={{ pointerEvents: "none", userSelect: "none" }}
          >
            {label}
          </text>
        )}
      </g>
    );
  };

  const themeColors =
    githubConfig.theme[resolvedTheme === "dark" ? "dark" : "light"];

  const hiddenRepos = tooltip
    ? Math.max(0, tooltip.repos.length - MAX_REPOS_IN_TIP)
    : 0;

  return (
    <Container className="github-section space-y-4 sm:space-y-6">
      <div className="mt-5 mb-1 flex flex-wrap items-center justify-between gap-x-3">
        <Heading as="h2" className="my-0 flex items-center gap-2">
          <GithubSvg className="size-7" />
          GitHub Activity
        </Heading>

        <Link
          href={gitSrc}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative inline-flex min-h-11 items-center gap-1 whitespace-nowrap text-sm font-medium md:text-lg"
        >
          <span className="relative">
            View Profile
            <span className="absolute bottom-0 left-0 h-0.5 w-full origin-right scale-x-0 bg-current transition-all duration-200 ease-out group-hover:origin-left group-hover:scale-x-100" />
          </span>

          <ArrowUpRight className="size-3 transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:scale-150 md:size-4" />
        </Link>
      </div>

      <div className="flex flex-col justify-between md:flex-row">
        <p className="mb-1">
          <b>{username}</b>&apos;s {subtitle}
        </p>

        <div className="md:text-right">
          <WakaTimeData />
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="border-primary mx-auto mb-4 size-8 animate-spin rounded-full border-2 border-t-transparent" />
            <p className="text-muted-foreground text-sm">
              {loadingState.description}
            </p>
          </div>
        </div>
      )}

      {!isLoading && hasError && (
        <div className="text-muted-foreground border-border rounded-xl border-2 border-dashed p-8 text-center">
          <div className="bg-muted mx-auto mb-4 flex size-16 items-center justify-center rounded-full">
            <GithubSvg className="size-8" />
          </div>

          <p className="mb-2 font-medium">{errorState.title}</p>
          <p className="mb-4 text-sm">{errorState.description}</p>

          <Button variant="outline">
            <Link
              href={gitSrc}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2"
            >
              <GithubSvg className="size-4" />
              {errorState.buttonText}
            </Link>
          </Button>
        </div>
      )}

      {!isLoading && !hasError && contributions.length > 0 && (
        <div className="mt-5 w-full space-y-5">
          {/* GitHub Stats */}
          <div className="divide-border/60 grid grid-cols-2 divide-x divide-y sm:grid-cols-4 sm:divide-y-0">
            <div className="px-2 py-3 sm:px-4 sm:pl-0">
              <p className="text-muted-foreground text-sm">Longest streak</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {stats.longestStreak}
                <span className="text-muted-foreground ml-1 text-xs font-normal">
                  days
                </span>
              </p>
            </div>

            <div className="px-2 py-3 sm:px-4">
              <p className="text-muted-foreground text-sm">Active days</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {stats.activeDays.toLocaleString()}
              </p>
            </div>

            <div className="px-2 py-3 sm:px-4">
              <p className="text-muted-foreground text-sm">Busiest day</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {stats.busiestDay?.count.toLocaleString() ?? "—"}
              </p>
            </div>

            <div className="px-2 py-3 sm:px-4 sm:pr-0">
              <p className="text-muted-foreground text-sm">
                Total contributions
              </p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {stats.totalContributions.toLocaleString()}
              </p>
            </div>
          </div>
          {/* Contribution Calendar */}
          <div className="w-full">
            <div ref={wrapperRef} className="relative w-full">
              <p className="mb-2 text-sm text-muted-foreground">Scroll horizontally to explore the year. Tap a day for details.</p>
              <div ref={scrollRef} className="contribution-scroll" role="region" aria-label="GitHub contribution calendar" tabIndex={0} onScroll={() => setTooltip(null)}>
                <div className="w-max">
                <ActivityCalendar
                  data={contributions}
                  colorScheme={resolvedTheme === "dark" ? "dark" : "light"}
                  maxLevel={githubConfig.maxLevel}
                  theme={githubConfig.theme}
                  blockSize={blockSize}
                  blockMargin={GAP}
                  blockRadius={10}
                  fontSize={15}
                  showColorLegend={false}
                  showTotalCount={false}
                  renderBlock={renderBlock}
                  labels={{
                    months: githubConfig.months,
                    weekdays: githubConfig.weekDays,
                  }}
                  style={{
                    color: "var(--foreground)",
                    margin: "0 auto",
                  }}
                />
              </div>

              </div>

              {/* Tooltip */}
              {tooltip && (
                <div
                  role="tooltip"
                  className="pointer-events-none absolute z-20 w-max max-w-[min(240px,100%)] -translate-x-1/2 -translate-y-full rounded-xl bg-white px-4 py-2 wrap-anywhere text-neutral-900 shadow-lg"
                  style={{ left: tooltip.left, top: tooltip.top - 8 }}
                >
                  {tooltip.repos.length > 0 ? (
                    <div className="space-y-1">
                      {tooltip.repos.slice(0, MAX_REPOS_IN_TIP).map((repo) => (
                        <div
                          key={repo.name}
                          className="flex items-center gap-2 text-sm font-semibold"
                        >
                          <span>{repo.name}</span>
                          <span className="inline-flex items-center gap-1 text-neutral-500">
                            <Star className="size-4 fill-current" />
                            {repo.stars}
                          </span>
                        </div>
                      ))}

                      {hiddenRepos > 0 && (
                        <div className="text-xs text-neutral-500">
                          +{hiddenRepos} more
                        </div>
                      )}

                      <div className="text-[11px] font-normal text-neutral-500">
                        {tooltip.date} · {tooltip.count} contribution
                        {tooltip.count === 1 ? "" : "s"}
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs font-medium">
                      {tooltip.date}: {tooltip.count} contribution
                      {tooltip.count === 1 ? "" : "s"}
                    </div>
                  )}
                </div>
              )}

              {/* Legend */}
              <div className="text-muted-foreground mt-4 flex items-center justify-center gap-3 text-xs">
                <span>Less</span>
                <div className="flex gap-1">
                  {themeColors.map((color: string) => (
                    <span
                      key={color}
                      className="size-3 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <span>More</span>
                <span className="ml-2 inline-flex items-center gap-1">
                  <span>💥</span> New repo
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </Container>
  );
};

export { Github };
