import { projects } from "@/lib/portfolio";
import {
  ProjectsView,
  type GalleryProject,
} from "@/components/projects/ProjectsView";

const city = projects.find((project) => project.slug === "smart-city")!;
const mobile = projects.find((project) => project.slug === "smart-x")!;
const finance = projects.find((project) => project.slug === "arthik360")!;

// Keep this order in sync with the six pins on the GitHub profile.
const pinned = [
  {
    slug: "bowtie",
    name: "Bowtie",
    date: "Dec 2026",
    description:
      "Tile Mac windows on a scrolling desktop. Build a layout with stacks and tabs, then restore a whole workspace with one shortcut.",
    tags: ["SwiftUI", "AppKit", "Rust"],
    repo: "Bowtie",
    link: {
      label: "Release",
      href: "https://github.com/samsaturn007-git/Bowtie/releases/latest",
    },
    logo: "bowtie.png",
    shots: ["bowtie-builder", "bowtie-alt"],
  },
  {
    slug: "floppy",
    name: "Floppy",
    date: "Dec 2026",
    description:
      "Map disk usage, mount cloud drives and verify backups by reading each file back. Available for Mac, with a Windows preview.",
    tags: ["Swift", "Go", "JavaScript"],
    repo: "Floppy",
    link: {
      label: "Release",
      href: "https://github.com/samsaturn007-git/Floppy/releases",
    },
    logo: "floppy.png",
    shots: ["floppy-dark"],
  },
  {
    slug: "testgrid",
    name: "TestGrid",
    date: "Nov 2026",
    description:
      "Distribute Playwright tests across three browsers. If a worker drops out, TestGrid retries the test and keeps both attempts on the timeline.",
    tags: ["Java", "Spring Boot", "Playwright"],
    repo: "TestGrid",
    link: {
      label: "Demo",
      href: "https://samsaturn007-git.github.io/TestGrid/",
    },
    logo: "testgrid.svg",
    video: true,
    category: "Dev tools",
  },
  {
    slug: "relaygo",
    name: "RelayGo",
    date: "Dec 2026",
    description:
      "Switch between Claude Code and Codex without writing a recap. Reopen linked chats and review both agents’ work in one local timeline.",
    tags: ["TypeScript", "Node.js", "CLI"],
    repo: "RelayGo",
    link: {
      label: "npm",
      href: "https://www.npmjs.com/package/relaygo",
    },
    logo: "relaygo.svg",
    shots: ["relaygo-diff", "relaygo-timeline"],
    category: "Dev tools",
  },
  {
    slug: "reprostamp",
    name: "ReproStamp",
    date: "Nov 2026",
    description:
      "Run the same test on two Git commits to verify a fix. Replay the failure and the passing run offline with screenshots, logs and traces.",
    tags: ["Python", "Playwright", "Docker"],
    repo: "ReproStamp",
    link: {
      label: "Live",
      href: "https://samsaturn007-git.github.io/ReproStamp/",
    },
    logo: "reprostamp.svg",
    video: true,
    category: "Dev tools",
  },
  {
    slug: "leakwatch",
    name: "LeakWatch",
    date: "May 2026",
    description:
      "Compare unusual spending patterns in India’s rural employment program. Trace a district’s score to the public records behind it.",
    tags: ["Next.js", "FastAPI", "SHAP"],
    repo: "leakwatch-mgnrega",
    shots: ["leakwatch-alt"],
    category: "Data & AI",
  },
] satisfies (GalleryProject & { repo: string })[];

const more: GalleryProject[] = [
  {
    slug: "cropguard",
    name: "CropGuard AI",
    date: "Apr 2026",
    description:
      "A research prototype that estimates heat, drought and waterlogging risk up to 48 hours ahead using weather and soil data.",
    tags: ["PyTorch", "FastAPI", "Next.js"],
    repo: "cropguard-ai",
    logo: "cropguard.svg",
    category: "Data & AI",
  },
  {
    slug: "urbanx-air",
    name: "UrbanX Air",
    date: "Nov 2025",
    description:
      "Investigate pollution spikes across Delhi NCR and simulate policy changes. Built with Team BRAVO6 for Smart India Hackathon 2025.",
    tags: ["React", "TypeScript", "Supabase"],
    repo: "urbanx-air-quality",
    category: "Data & AI",
  },
  {
    slug: mobile.slug,
    name: mobile.name,
    date: mobile.year,
    description:
      "Check local air quality, find nearby emergency services and share neighborhood updates from a phone.",
    tags: mobile.tags,
    repo: "smartx-civic-mobile",
    caseStudy: mobile.slug,
    theme: mobile.theme,
    video: true,
    shots: ["smart-x-air", "smart-x-wind"],
  },
  {
    slug: "offer-scout",
    name: "Offer Scout",
    date: "Dec 2026",
    description:
      "Compare the trials and discounts visible on your ChatGPT accounts in a Mac dashboard. Each account runs in its own browser session.",
    tags: ["Swift", "WebKit", "JavaScript"],
    repo: "offer-scout",
    link: {
      label: "Release",
      href: "https://github.com/samsaturn007-git/offer-scout/releases/latest",
    },
    logo: "offer-scout.png",
    shots: ["offer-scout-light"],
  },
  {
    slug: "urban-x",
    name: "Urban X",
    date: "Aug 2025",
    description:
      "Follow a traffic alert from the city map to a single district, then check nearby parking and street lighting.",
    tags: ["React", "TypeScript", "REST APIs"],
    repo: "smart-city-operations",
    link: {
      label: "Live",
      href: city.live,
    },
    caseStudy: city.slug,
    theme: city.theme,
    logo: "urban-x.png",
    video: true,
    category: "Data & AI",
  },
  {
    slug: finance.slug,
    name: finance.name,
    date: finance.year,
    description:
      "Track income, expenses and investments in one place. Switch between weekly, monthly and yearly views to see how the balance changed.",
    tags: finance.tags,
    caseStudy: finance.slug,
    theme: finance.theme,
    video: true,
  },
  {
    slug: "equator-studio",
    name: "Equator Studio",
    date: "Feb 2026",
    description:
      "Turn a product photo and a brand brief into ad concepts, edit a landing page and follow incoming leads.",
    tags: ["Next.js", "Gemini", "Supabase"],
    repo: "equator-marketing-studio",
    logo: "equator.png",
    category: "Data & AI",
  },
  {
    slug: "equator-campaigns",
    name: "Equator Campaigns",
    date: "Feb 2026",
    description:
      "See what a creator campaign earned after payouts. Trace revenue back to individual orders and compare margins across businesses.",
    tags: ["Next.js", "TypeScript", "Supabase"],
    repo: "equator-campaign-dashboard",
    logo: "equator.png",
    category: "Data & AI",
  },
  {
    slug: "sigils",
    name: "Sigils 5K",
    date: "Dec 2026",
    description:
      "A collection of 57 Mac wallpapers based on this site’s animated background. One dynamic wallpaper cycles through 16 palettes over 24 hours.",
    tags: ["Canvas", "HEIC", "macOS"],
    repo: "sigils-wallpapers",
    link: {
      label: "Release",
      href: "https://github.com/samsaturn007-git/sigils-wallpapers/releases/latest",
    },
    shots: ["sigils-light"],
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
    slug: "mirror",
    name: "Smart Mirror",
    date: "Oct 2025",
    description:
      "A voice-controlled mirror that displays the weather, tasks, news and a music visualizer around the edges of the glass.",
    tags: ["React", "JavaScript", "Web Speech API"],
    repo: "IOE",
    link: {
      label: "Live",
      href: "https://ioe-lovat.vercel.app/",
    },
  },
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
