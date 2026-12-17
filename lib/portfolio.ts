export const profile = {
  name: "Samuel Dsouza",
  email: "samsaturn007@gmail.com",
  github: "https://github.com/samsaturn007-git",
  linkedin: "https://www.linkedin.com/in/samuel-dsouza",
};

export const projects = [
  {
    slug: "arthik360",
    number: "01",
    name: "Arthik360",
    type: "Fintech platform",
    subtitle: "A clearer view of personal finance.",
    summary:
      "A full-stack cockpit for tracking income, expenses, assets, and portfolio performance.",
    context: "Genofin Labs · Internship",
    year: "2025",
    tags: ["React", "Node.js", "Firebase", "Chart.js"],
    challenge:
      "Income, spending, assets, and investments are often viewed separately. Arthik360 brings those signals together so users can understand their financial position from a single dashboard.",
    contribution:
      "I built the full-stack finance platform with React, Node.js, Express, and Firebase. I integrated Aadhaar eKYC for identity verification, Smallcase and TickerTape for financial data, and Chart.js for visual analytics.",
    design:
      "The reconstruction gives the balance and its trend the most space. A short range switch changes the view in place, while the summary tiles keep spending and investment context visible.",
    interaction:
      "Switch the date range to see the comparison and chart update together.",
    theme: "finance",
  },
  {
    slug: "smart-x",
    number: "02",
    name: "Smart X",
    type: "Civic mobile app",
    subtitle: "City services in your pocket.",
    summary:
      "A mobile hub for traffic routing, air quality, public alerts, and citizen reports.",
    context: "Project · Android",
    year: null,
    tags: ["React Native", "TypeScript", "Supabase", "IoT"],
    challenge:
      "City information is most useful at the moment someone needs it. Smart X brings local conditions, route guidance, and public services into one mobile experience.",
    contribution:
      "I developed the React Native Android app with Supabase, integrated AI-powered routing and IoT-based AQI monitoring, and implemented authentication, real-time sync, push notifications, and complaint tracking.",
    design:
      "The reconstruction pairs a readable map with a single card for the active layer. Each tab changes both the map and the information card, so location and status stay connected.",
    interaction:
      "Swipe across the phone or tap a tab to explore routes, air quality, and alerts.",
    theme: "mobile",
  },
  {
    slug: "smart-city",
    live: "https://urban-x-eosin.vercel.app/analytics",
    number: "03",
    name: "Smart City Management AI",
    type: "Urban analytics",
    subtitle: "A city’s signals, in one view.",
    summary:
      "An urban operations dashboard connecting IoT monitoring with a citizen-facing mobile app.",
    context: "Project · Operations dashboard",
    year: null,
    tags: ["React", "REST APIs", "AI", "Data visualization"],
    challenge:
      "Municipal teams need to see what is happening across different parts of a city and identify which signals need attention.",
    contribution:
      "I engineered a dashboard for live IoT monitoring and urban analytics, then connected its REST APIs and web services to Smart X for cross-platform access and citizen engagement.",
    design:
      "The reconstruction puts the map and event queue side by side. Status filters narrow the view while the map keeps the location of each event visible.",
    interaction:
      "Tap a sensor to highlight its event, or filter the queue and select an event to locate it.",
    theme: "city",
  },
] as const;

export type Project = (typeof projects)[number];
export type Theme = Project["theme"];

export const experience = [
  {
    time: "Jun – Aug 2025",
    title: "Full Stack Web Development Intern",
    org: "Genofin Labs",
    detail:
      "Built Arthik360 and integrated identity verification, investment data, and interactive financial dashboards.",
    tags: ["React", "Express", "Firestore", "Chart.js"],
  },
  {
    time: "Mar – Jun 2025",
    title: "Mobile Application Development Intern",
    org: "TechEntrepreneurs",
    detail:
      "Developed and optimized iOS and Android apps, integrating REST APIs, secure authentication, and responsive mobile interfaces.",
    tags: ["React Native", "Flutter", "Firebase"],
  },
  {
    time: "2022 – 2026",
    title: "B.E. in Information Technology",
    org: "Don Bosco Institute of Technology",
    detail: "Mumbai, Maharashtra",
    tags: [],
  },
];

export const highlights = [
  ["01", "First place", "DBIT CodeVerse · Mumbai"],
  ["02", "Grand finalist", "Smart India Hackathon 2025"],
  ["03", "Runner-up", "PVG Pune Hackathon"],
  ["04", "Creative Head", "Computer Society of India"],
];
