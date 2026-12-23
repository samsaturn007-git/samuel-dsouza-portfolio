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
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  CodeXml,
  LocateFixed,
  LockKeyhole,
  Monitor,
  ShieldCheck,
  X,
} from "lucide-react";
import { useSwipe } from "@/components/common/useSwipe";
import { profile, type Theme } from "@/lib/portfolio";
import { Github } from "@/svgs/socials/Github";
import "@fontsource-variable/inter";
import "@fontsource/instrument-serif/latin-400.css";
import styles from "./ProjectsView.module.css";

export type GalleryProject = {
  slug: string;
  name: string;
  date: string | null;
  description: string;
  tags: readonly string[];
  logo?: string;
  shots?: string[];
  video?: boolean;
  developerTool?: boolean;
  repo?: string;
  caseStudy?: string;
  theme?: Theme;
  live?: string;
  release?: string;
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
  const destination = project.live ?? project.release;
  const action = project.live ? "Live" : "Release";
  const status = project.live
    ? "Live demo"
    : project.release
      ? "Release available"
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
          {destination ? (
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
        {destination && (
          <a
            href={destination}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${action} for ${project.name}`}
            className={styles.live}
          >
            {action}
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

const filters = ["All", "Products", "Developer tools"] as const;

export function ProjectsView({
  projects,
  previewCount,
}: {
  projects: GalleryProject[];
  previewCount?: number;
}) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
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


  const matches = (project: GalleryProject) =>
    filter === "All" ||
    filter === (project.developerTool ? "Developer tools" : "Products");
  const results = projects.filter(matches);
  const featured = previewCount
    ? projects.slice(0, previewCount).filter(matches)
    : results;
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
      <Heading
        id="projects-heading"
        className="instrument text-2xl font-normal text-neutral-800 sm:text-3xl dark:text-neutral-200"
      >
        Projects
      </Heading>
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
            onClick={() => setFilter(label)}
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
      {(expanded || remaining.length > 0) && (
        <div className={`${styles.toggle} mt-10 flex justify-center`}>
          <button
            type="button"
            aria-controls="project-grid"
            aria-expanded={expanded}
            onClick={(event) => toggleProjects(event.detail === 0)}
            className="min-h-10 cursor-pointer rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary/90"
          >
            {expanded ? "See Less" : "See More"}
          </button>
        </div>
      )}
      {filter !== "Developer tools" && (
        <aside aria-label="Private projects" className="mt-8">
          <div className={styles.rule} aria-hidden="true" />
          <h3 className="mb-3 flex items-center gap-1.5 font-medium text-muted-foreground">
            <LockKeyhole size={14} aria-hidden="true" /> Private projects
          </h3>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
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
          </dl>
        </aside>
      )}
      {selected && (
        <Screenshots project={selected} close={() => setSelected(null)} />
      )}
    </section>
  );
}
