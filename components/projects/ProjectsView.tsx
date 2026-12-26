"use client";

import {
  type ReactNode,
  ViewTransition,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Aperture,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  CodeXml,
  LocateFixed,
  LockKeyhole,
  Monitor,
  Wind,
  ShieldCheck,
  X,
} from "lucide-react";
import { useSwipe } from "@/components/common/useSwipe";
import { profile, type Theme } from "@/lib/portfolio";
import { Github } from "@/svgs/socials/Github";
import "@fontsource-variable/inter";
import "@fontsource/instrument-serif/latin-400.css";
import styles from "./ProjectsView.module.css";

const filters = ["All", "Products", "Dev tools", "Data & AI"] as const;
type Filter = (typeof filters)[number];

const linkStatus = {
  Live: "Live demo",
  Demo: "Recorded demo",
  Release: "Release available",
  npm: "Published on npm",
};

export type GalleryProject = {
  slug: string;
  name: string;
  date: string | null;
  description: string;
  tags: readonly string[];
  logo?: string;
  shots?: string[];
  video?: boolean;
  category?: Exclude<Filter, "All">;
  repo?: string;
  caseStudy?: string;
  theme?: Theme;
  link?: { label: keyof typeof linkStatus; href: `https://${string}` };
};

const enviroTrack: GalleryProject = {
  slug: "envirotrack",
  name: "EnviroTrack",
  date: "Feb 2026",
  description:
    "Compare factory sensor readings with environmental thresholds and track alerts across sites.",
  tags: ["Next.js", "DynamoDB", "Cognito"],
  shots: ["envirotrack-alt"],
};

function AppIcon({ project }: { project: GalleryProject }) {
  if (project.logo) {
    return (
      <Image
        src={`/projects/logos/${project.logo}`}
        alt=""
        width={24}
        height={24}
        unoptimized
        className="size-6 shrink-0 rounded-md object-contain"
      />
    );
  }

  const icons: Record<string, ReactNode> = {
    envirotrack: (
      <ShieldCheck className="bg-gradient-to-br from-emerald-400 to-teal-600 text-white" />
    ),
    "urbanx-air": <Wind className="bg-[#092739] text-teal-300" />,
    sigils: <Aperture className="bg-black text-lime-300" />,
    "smart-x": <LocateFixed className="bg-[#18251e] text-[#d2f47b]" />,
    arthik360: <CircleDollarSign className="bg-[#ece6ff] text-[#654abe]" />,
    mirror: <Monitor className="bg-black text-cyan-300" />,
    leakwatch: (
      <span className="bg-[#f9f6ee] font-serif text-lg font-bold text-black">
        L<b className="text-red-600">.</b>
      </span>
    ),
  };
  return (
    <span className={styles.icon} aria-hidden="true">
      {icons[project.slug] ?? <CodeXml />}
    </span>
  );
}

function Preview({
  project,
  open,
}: {
  project: GalleryProject;
  open: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const src = `/projects/previews/${project.slug}`;

  function play() {
    if (window.matchMedia("(prefers-reduced-motion: reduce), (hover: none)").matches) return;
    // Leave the still visible if the browser blocks playback.
    video.current?.play().catch(() => {});
  }

  function stop() {
    video.current?.pause();
  }

  return (
    <button
      type="button"
      aria-label={`View ${project.name} screenshots`}
      aria-haspopup="dialog"
      onClick={() => {
        stop();
        open();
      }}
      onMouseEnter={play}
      onMouseLeave={stop}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) play();
      }}
      onBlur={stop}
      className={styles.cover}
      data-project={project.slug}
    >
      <Image src={src + ".webp"} alt="" fill unoptimized />
      {project.video ? (
        <video
          ref={video}
          src={src + ".webm"}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          onPlaying={(event) => {
            event.currentTarget.style.opacity = "1";
          }}
          onPause={(event) => {
            event.currentTarget.style.opacity = "0";
            event.currentTarget.currentTime = 0;
          }}
        />
      ) : project.shots?.length ? (
        <Image
          src={`/projects/previews/${project.shots[0]}.webp`}
          alt=""
          fill
          unoptimized
          className={styles.alternate}
        />
      ) : null}
    </button>
  );
}

function Screenshots({
  project,
  close,
}: {
  project: GalleryProject;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const shots = [project.slug, ...(project.shots ?? [])];
  const currentShot = `/projects/previews/${shots[index]}.webp`;
  const step = (by: number) =>
    setIndex((i) => (i + by + shots.length) % shots.length);

  const swipe = useSwipe(step);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={`${project.name} screenshots`}
      className={styles.viewer}
      onClose={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
      }}
    >
      <div className="flex items-center gap-2 px-2 py-1">
        <AppIcon project={project} />
        <strong className="mr-auto min-w-0 truncate text-sm">{project.name}</strong>
        {shots.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous screenshot"
              onClick={() => step(-1)}
            >
              <ChevronLeft size={18} />
            </button>
            <span className="whitespace-nowrap" aria-live="polite">
              {index + 1} / {shots.length}
            </span>
            <button
              type="button"
              aria-label="Next screenshot"
              onClick={() => step(1)}
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}
        <button
          type="button"
          aria-label="Close screenshots"
          onClick={() => dialog.current?.close()}
        >
          <X size={18} />
        </button>
      </div>
      <a
        {...(shots.length > 1 ? swipe : {})}
        className={styles.fullShot}
        href={currentShot}
        aria-label="Open full-size screenshot in a new tab"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Image
          src={currentShot}
          alt={`${project.name} interface, view ${index + 1}`}
          fill
          unoptimized
          className="object-contain"
        />
      </a>
    </dialog>
  );
}

function ProjectCard({
  project,
  open,
}: {
  project: GalleryProject;
  open: () => void;
}) {
  const { link } = project;
  const status = link
    ? linkStatus[link.label]
    : project.caseStudy
      ? "Interactive prototype"
      : "Source available";
  return (
    <article className="flex min-w-0 flex-col gap-2">
      <ViewTransition
        name={project.theme ? "project-" + project.theme : undefined}
        share="case-zoom"
        default="none"
      >
        <Preview project={project} open={open} />
      </ViewTransition>
      <div>
        <div className="flex items-center justify-between gap-x-2">
          <h3 className="flex items-center gap-2 text-lg leading-7 font-semibold">
            <AppIcon project={project} />
            {project.name}
          </h3>
          {project.date && (
            <span className="whitespace-nowrap">{project.date}</span>
          )}
        </div>
        <div className="mt-1 flex items-center gap-1">
          {link ? (
            <BadgeCheck
              size={16}
              strokeWidth={1.5}
              className="text-green-500"
              aria-hidden="true"
            />
          ) : (
            <CodeXml
              size={16}
              className="text-muted-foreground"
              aria-hidden="true"
            />
          )}
          {status}
        </div>
      </div>
      <p className="text-sm text-[#707070] dark:text-neutral-400">
        {project.description}
      </p>
      <ul className="flex flex-wrap gap-1">
        {project.tags.map((tag) => (
          <li
            key={tag}
            className="rounded-[10px] bg-secondary/85 px-2.5 py-1 text-secondary-foreground"
          >
            {tag}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
        {project.repo && (
          <a
            href={`${profile.github}/${project.repo}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`GitHub for ${project.name}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-2.5 font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Github className="size-4" /> GitHub
          </a>
        )}
        {link && (
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${link.label} for ${project.name}`}
            className={styles.live}
          >
            {link.label}
            <span aria-hidden="true">
              <ArrowUpRight size={16} />
              <ArrowUpRight size={16} />
            </span>
          </a>
        )}
        {project.caseStudy && (
          <Link
            href={`/work/${project.caseStudy}`}
            aria-label={`${project.name} case study`}
            className="inline-flex h-8 items-center gap-1 rounded-lg px-1 font-medium hover:underline"
          >
            Case study <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}

const repositories = [
  ["Equator Platform", "Tenant isolation for WhatsApp support", "equator-platform"],
  ["Equator Reels", "Short video feed and threaded replies", "equator-reels-mobile"],
  ["Reels API", "Uploads, comments and rewards", "equator-reels-api"],
  ["Tesser", "Camera capture and direct messages", "tesser-social-video"],
  ["UrbanX Mumbai", "District maps and traffic trends", "UrbanX"],
  ["Creator Network", "Campaign briefs and creator matching", "equator-creator-network"],
  ["Knee Motion", "Simulated movement and stability", "knee-motion-simulator"],
  ["Finna", "Interactive credit score simulator", "finna-credit-app"],
];

function RepositoryList() {
  return (
    <aside className="mt-8" aria-labelledby="other-repositories">
      <div className={styles.rule} aria-hidden="true" />
      <h2 id="other-repositories" className="mb-3 flex items-center gap-2 font-medium">
        <Github className="size-4" /> More on GitHub
      </h2>
      <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
        {repositories.map(([name, summary, repo]) => (
          <li key={repo}>
            <a
              className="group flex items-center justify-between gap-2 py-2"
              href={`${profile.github}/${repo}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>
                <strong className="block text-sm font-semibold group-hover:underline">{name}</strong>
                <span className="text-muted-foreground">{summary}</span>
              </span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export function ProjectsView({
  projects,
  previewCount,
}: {
  projects: GalleryProject[];
  previewCount?: number;
}) {
  const [filter, setFilter] = useState<Filter>("All");
  const [selected, setSelected] = useState<GalleryProject | null>(null);
  const [expanded, setExpanded] = useState(false);
  const closing = useRef<ResizeObserver | null>(null);
  const extra = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  const results = projects.filter(
    (project) => filter === "All" || filter === (project.category ?? "Products"),
  );
  const featured = results.slice(0, previewCount);
  const remaining = results.slice(featured.length);
  const Heading = previewCount ? "h2" : "h1";
  const card = (project: GalleryProject) => (
    <ProjectCard
      key={project.slug}
      project={project}
      open={() => setSelected(project)}
    />
  );

  useEffect(() => () => closing.current?.disconnect(), []);

  function toggleProjects(keyboard: boolean) {
    closing.current?.disconnect();
    const panel = extra.current;
    if (expanded && panel) {
      // Compensate only for the rows removed above See Less. Opening
      // leaves the viewport still, so the grid grows down from the button.
      let height = panel.offsetHeight;
      const follow = (next: number) => {
        window.scrollBy({ top: next - height, behavior: "instant" });
        height = next;
      };
      if (reduced) {
        follow(0);
      } else {
        closing.current = new ResizeObserver(([entry]) => {
          follow(Math.round(entry.contentRect.height));
        });
        closing.current.observe(panel);
      }
    }
    setExpanded(!expanded);
    if (keyboard && !expanded) {
      requestAnimationFrame(() => {
        extra.current?.querySelector("button")?.focus({ preventScroll: true });
      });
    }
  }

  return (
    <section
      className={styles.gallery}
      aria-labelledby="projects-heading"
    >
      <div className="flex items-center justify-between gap-2">
        <Heading
          id="projects-heading"
          className="instrument text-2xl font-normal text-neutral-800 sm:text-3xl dark:text-neutral-200"
        >
          Projects
        </Heading>
        <a
          href={previewCount ? "/projects" : profile.github + "?tab=repositories"}
          className="inline-flex min-h-9 items-center gap-1 font-medium text-muted-foreground hover:text-foreground hover:underline"
        >
          {previewCount ? "All projects" : "All repositories"}
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
      <div className={styles.rule} aria-hidden="true" />
      <div
        role="group"
        aria-label="Project category"
        className={styles.filters}
      >
        {filters.map((label) => (
          <button
            key={label}
            type="button"
            aria-pressed={label === filter}
            onClick={() => {
              if (label === filter) return;
              closing.current?.disconnect();
              setExpanded(false);
              setFilter(label);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <span className="sr-only" aria-live="polite">
        Showing {expanded ? results.length : featured.length} of {results.length} projects
      </span>
      <div id="project-grid">
        <div className={styles.grid}>{featured.map(card)}</div>
        <AnimatePresence
          initial={false}
          onExitComplete={() => closing.current?.disconnect()}
        >
          {expanded && remaining.length > 0 && (
            <motion.div
              key="more"
              ref={extra}
              className={styles.extra}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{
                height: 0,
                opacity: 0,
                transition: {
                  duration: reduced ? 0 : 0.48,
                  ease: [0.4, 0, 0.25, 1],
                },
              }}
              transition={{
                duration: reduced ? 0 : 0.68,
                ease: [0.45, 0, 0.25, 1],
                opacity: { duration: reduced ? 0 : 0.34 },
              }}
            >
              <div className={styles.grid}>{remaining.map(card)}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {remaining.length > 0 && (
        <div className={`${styles.toggle} mt-10 flex justify-center`}>
          <button
            type="button"
            aria-controls="project-grid"
            aria-expanded={expanded}
            onClick={(event) => toggleProjects(event.detail === 0)}
            className="min-h-10 cursor-pointer rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary/90"
          >
            {expanded ? "Show less" : `Show ${remaining.length} more`}
          </button>
        </div>
      )}
      {filter === "All" && !previewCount && <RepositoryList />}
      {(filter === "All" || filter === "Products") && (
        <aside aria-label="Private projects" className="mt-8">
          <div className={styles.rule} aria-hidden="true" />
          <h3 className="mb-3 flex items-center gap-1.5 font-medium text-muted-foreground">
            <LockKeyhole size={14} aria-hidden="true" /> Private projects
          </h3>
          <dl className="grid gap-5 text-sm sm:grid-cols-3">
            <div>
              <dt className="font-semibold">ZenEdits</dt>
              <dd className="mt-1 text-muted-foreground">
                A workspace for matching product shots and keeping edits consistent
                across a cosmetics collection.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">SigmaEdits</dt>
              <dd className="mt-1 text-muted-foreground">
                A desktop video editor that assembles talking-head footage into
                a first cut in each client’s style.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">{enviroTrack.name}</dt>
              <dd className="mt-1 text-muted-foreground">
                {enviroTrack.description}{" "}
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-label="View EnviroTrack screenshots"
                  onClick={() => setSelected(enviroTrack)}
                  className="cursor-pointer underline underline-offset-2 hover:text-foreground"
                >
                  Screenshots
                </button>
              </dd>
            </div>
          </dl>
        </aside>
      )}
      {selected && (
        <Screenshots project={selected} close={() => setSelected(null)} />
      )}
    </section>
  );
}
