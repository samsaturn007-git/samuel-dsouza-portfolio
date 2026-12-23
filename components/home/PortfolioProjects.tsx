import { projects } from "@/lib/portfolio";
import {
  ProjectsView,
  type GalleryProject,
} from "@/components/projects/ProjectsView";

const city = projects.find((project) => project.slug === "smart-city")!;

// Keep the homepage independent of the archive order and its category filters.
type PublishedProject = GalleryProject &
  ({ live: `https://${string}` } | { release: `https://${string}` });

const pinned = [
  {
    slug: "floppy",
    name: "Floppy",
    date: "Dec 2026",
    description:
      "Map disk usage, find duplicates and verify backups by reading each file back. Available for Mac and in preview for Windows.",
    tags: ["Swift", "Go", "JavaScript"],
    repo: "Floppy",
    release: "https://github.com/samsaturn007-git/Floppy/releases",
    logo: "floppy.png",
    shots: ["floppy-dark"],
  },
  {
    slug: "bowtie",
    name: "Bowtie",
    date: "Dec 2026",
    description:
      "Tile, stack and scroll through Mac windows with a trackpad or keyboard. Try eight layouts in a practice workspace.",
    tags: ["SwiftUI", "AppKit", "Rust"],
    repo: "Bowtie",
    release: "https://github.com/samsaturn007-git/Bowtie/releases/latest",
    logo: "bowtie.png",
    shots: ["bowtie-alt"],
  },
  {
    slug: "testgrid",
    name: "TestGrid",
    date: "Nov 2026",
    description:
      "Run Playwright tests across three browsers. Inspect failed runs, retries and traces when a worker drops out.",
    tags: ["Java", "Spring Boot", "Playwright"],
    repo: "TestGrid",
    live: "https://samsaturn007-git.github.io/TestGrid/",
    logo: "testgrid.svg",
    video: true,
    developerTool: true,
  },
  {
    slug: "reprostamp",
    name: "ReproStamp",
    date: "Nov 2026",
    description:
      "Run the same browser tests on two Git commits and replay the results offline with screenshots, logs and traces.",
    tags: ["Python", "Playwright", "Docker"],
    repo: "ReproStamp",
    live: "https://samsaturn007-git.github.io/ReproStamp/",
    logo: "reprostamp.svg",
    video: true,
    developerTool: true,
  },
] satisfies [
  PublishedProject,
  PublishedProject,
  PublishedProject,
  PublishedProject,
];

const more: GalleryProject[] = [
  {
    slug: "urban-x",
    name: "Urban X",
    date: "Aug 2025",
    description:
      "Compare traffic flow, parking occupancy and street lighting across city districts in one operations dashboard.",
    tags: ["React", "TypeScript", "MongoDB"],
    repo: "smart-city-operations",
    live: city.live,
    caseStudy: city.slug,
    theme: city.theme,
    logo: "urban-x.png",
    video: true,
  },
  {
    slug: "equator",
    name: "Equator AI",
    date: "Jul 2026",
    description:
      "A product site for a WhatsApp business assistant, with illustrated Mumbai scenes, sample chats and a pricing calculator.",
    tags: ["Next.js", "TypeScript", "React"],
    repo: "equator-ai-website",
    logo: "equator.png",
    shots: ["equator-alt"],
  },
  {
    slug: "leakwatch",
    name: "LeakWatch",
    date: "May 2026",
    description:
      "Explore unusual patterns in MGNREGA spending, compare districts and trace each score back to public records.",
    tags: ["Next.js", "FastAPI", "SHAP"],
    repo: "leakwatch-mgnrega",
    shots: ["leakwatch-alt"],
  },
  {
    slug: "cropguard",
    name: "CropGuard AI",
    date: "Apr 2026",
    description:
      "A research prototype that uses weather and soil data to forecast crop stress from heat, drought or waterlogging up to 48 hours ahead.",
    tags: ["PyTorch", "FastAPI", "Next.js"],
    repo: "cropguard-ai",
    logo: "cropguard.svg",
  },
  {
    slug: "colosseum",
    name: "Colosseum",
    date: "Feb 2026",
    description:
      "Scroll through an animated festival opening, browse events and plan a day at Eterna.",
    tags: ["Next.js", "GSAP", "Canvas"],
    repo: "colosseum-eterna",
    logo: "colosseum.svg",
    shots: ["colosseum-alt"],
  },
  {
    slug: "envirotrack",
    name: "EnviroTrack",
    date: "Feb 2026",
    description:
      "Review factory sensor readings, compare sites against environmental thresholds and track alerts in one dashboard.",
    tags: ["Next.js", "DynamoDB", "Cognito"],
    repo: "industrial-compliance-monitor",
    shots: ["envirotrack-alt"],
  },
  {
    slug: "mirror",
    name: "Smart Mirror",
    date: "Oct 2025",
    description:
      "A voice-controlled mirror that displays the weather, tasks, news and a music visualizer around the edges of the glass.",
    tags: ["React", "JavaScript", "Web Speech API"],
    repo: "IOE",
    live: "https://ioe-lovat.vercel.app/",
  },
  ...projects
    .filter((project) => project.slug !== city.slug)
    .map((project) => ({
      slug: project.slug,
      name: project.name,
      date: project.year,
      description: project.summary,
      tags: project.tags,
      caseStudy: project.slug,
      theme: project.theme,
      video: true,
      ...(project.slug === "smart-x" && {
        repo: "smartx-civic-mobile",
        shots: ["smart-x-air", "smart-x-wind"],
      }),
    })),
];

export function PortfolioProjects({
  featured = false,
}: {
  featured?: boolean;
}) {
  return (
    <ProjectsView
      projects={[...pinned, ...more]}
      previewCount={featured ? pinned.length : undefined}
    />
  );
}
