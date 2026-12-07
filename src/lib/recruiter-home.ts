import { SITE } from "./site";

export const HERO_METRICS = {
  gpa: 4.0,
  projectsShipped: 7,
  dailyRequests: 2_000_000,
} as const;

/** Three capability pillars — who I am, not roles I'm applying to */
export const PROOF_CARDS = [
  {
    id: "system-design",
    label: "At scale",
    headline: "System design in production",
    subline: "Architecture · reliability · performance",
    detail:
      "At Cognizant I contributed to Spring Boot microservices at 2M+ requests/day and 99.9% uptime — optimizing a hot-path query from P99 ~250ms to ~50ms and learning what reliability under load actually requires.",
    metrics: ["2M+ req/day", "99.9% uptime", "P99 optimization", "Microservices"],
    color: "#5dcaa5",
    icon: "scale",
  },
  {
    id: "fullstack",
    label: "End to end",
    headline: "Full-stack products shipped",
    subline: "UI · API · data · deploy",
    detail:
      "Wildmate, JobHuntOS, AlgoChronicle, StudyGlobal, and AgriWise — complete UIs, APIs, data models, and deploys I own. WalletGyde internship: 35% engagement ↑ and 40% faster transactions while earning my Master's.",
    metrics: ["7 featured apps", "Chrome Web Store", "Live on Vercel", "Real-time systems"],
    color: "#e8c49a",
    icon: "ship",
  },
  {
    id: "networking",
    label: "How systems connect",
    headline: "Networking & systems depth",
    subline: "TCP/IP · routing · CI/CD · cloud",
    detail:
      "MS coursework in computer networks (TCP/IP, BGP/OSPF) plus production infra work — Docker/CI at Cognizant, AlgoChronicle's push-to-publish pipeline, and thinking about how services talk, fail, and recover.",
    metrics: ["TCP/IP · BGP/OSPF", "GitHub Actions", "Docker / CI", "Azure DevOps"],
    color: "#8eb4d4",
    icon: "infra",
  },
] as const;

export const IMPACT_PROJECTS = [
  {
    id: "agriwise",
    title: "AgriWise",
    tag: "AgriTech · AI · Live",
    role: "Solo engineer · full-stack product and AI features",
    lanes: ["AI", "Full-Stack"],
    previewImage: "/project-previews/agriwise.jpg",
    journey: "Widest platform scope — 8 modules shipped solo",
    problem:
      "Indian farmers had no single platform connecting soil data, market prices, weather, and government financial schemes — just fragmented, unreliable sources.",
    solution:
      "A full digital agriculture ecosystem: AI-powered soil and crop recommendations, real-time pricing and 30-day forecasts across 2,500+ mandis, a cultivation calendar with weather alerts, a supply-chain marketplace, and loan/scheme navigation — in 22 Indian languages.",
    learned:
      "How to scope and ship a genuinely multi-domain product — agronomy, commodity markets, weather, and government finance — as one coherent platform, and where AI adds real signal versus where it's just noise.",
    result: "Live at agriwise-mauve.vercel.app",
    resultDetail:
      "8 integrated modules — soil intelligence, 2,500+ mandi price forecasts, cultivation planning, and financial-scheme navigation.",
    stack: ["Next.js", "Tailwind CSS", "Turbopack"],
    color: "#65a30d",
    liveHref: "https://agriwise-mauve.vercel.app/",
  },
  {
    id: "neocortex",
    title: "Neocortex",
    subtitle: "Jarvis Life OS",
    tag: "AI · Multi-Agent · In progress",
    role: "Solo engineer · product, architecture, backend, and UI",
    lanes: ["AI", "Backend"],
    journey: "Most ambitious — learning new tech at scale",
    problem:
      "My day spans fitness, job search, DSA practice, and deep work — but every tool lives in a different app.",
    solution:
      "A local-first life OS: FastAPI backend with 15 specialized agents, Next.js command center, Expo mobile HUD, and a 6-provider LLM failover chain.",
    learned:
      "Ambitious scope is fine if you break it into agents. I learned Python/FastAPI deeply, multi-agent orchestration, and how to stay disciplined on a long-running side project.",
    result: "15 agents orchestrated",
    resultDetail: "Jarvis, Stark, Hercules, Turing, Cicero — each agent owns one domain of my life.",
    stack: ["FastAPI", "Python", "Next.js", "Expo", "SQLite", "n8n", "Groq", "Gemini"],
    color: "#8b5cf6",
    href: "https://github.com/srujanchidarla/neocortex",
  },
  {
    id: "jobhuntos",
    title: "JobHuntOS",
    tag: "AI · Chrome Extension",
    role: "Solo engineer · extension, LLM routing, and product delivery",
    lanes: ["AI", "Full-Stack"],
    previewImage: "/project-previews/jobhuntos.jpg",
    journey: "First product in the Chrome Web Store",
    problem:
      "Job applications take hours — tailoring resumes, fighting ATS forms, hunting recruiters.",
    solution:
      "MV3 Chrome extension with BYOK LLM routing, streaming fit analysis, resume export, and smart autofill.",
    learned:
      "Browser extension architecture (MV3), streaming APIs, and shipping a product strangers actually install. Small scope, real users.",
    result: "Live on Chrome Web Store",
    resultDetail: "~2 min per application across LinkedIn, Greenhouse, Workday, Lever & more.",
    stack: ["Chrome MV3", "Node.js", "SSE", "LLM Router"],
    color: "#6366f1",
    href: "https://chromewebstore.google.com/detail/jobhuntos/cmdfelnbelngbjahjeglfkaoeclcnjec",
    liveHref: "https://job-hunt-os-eosin.vercel.app/",
  },
  {
    id: "campfirechai",
    title: "Wildmate",
    tag: "Community · Full-Stack · Live",
    role: "Solo full-stack engineer · product through deployment",
    lanes: ["Full-Stack", "Backend"],
    previewImage: "/project-previews/campfirechai.jpg",
    journey: "First full-stack app shipped to real users",
    problem:
      "Outdoor adventurers had no single place to find crews, plan trips, and handle the logistics — permits, gear, carpools — around hikes, paddles, and climbs.",
    solution:
      "Full-stack monorepo: React 19 + Vite frontend, Express 5 + MongoDB API, Socket.io real-time trip chat, and Magic Paste — paste a messy trip idea and get a structured itinerary with geocoded waypoints — live at wildmate.app.",
    learned:
      "How to ship end-to-end: database design, real-time features, deployment, and iterating from user feedback. This taught me production full-stack ownership.",
    result: "Live at wildmate.app",
    resultDetail: "15+ metro hubs, real-time trip coordination, and Magic Paste AI drafting.",
    stack: ["React 19", "Node.js", "Express", "MongoDB", "Socket.io", "Vite"],
    color: "#f59e0b",
    href: "https://github.com/srujanchidarla/CampfireChai",
    liveHref: "https://wildmate.app/",
  },
  {
    id: "algochronicle",
    title: "AlgoChronicle",
    tag: "DSA · Learning Platform · App Store & Chrome Web Store",
    role: "Founder & developer · full-stack product, Firebase, the iOS and Android apps, the Chrome extension, and the automation pipeline",
    previewImage: "/project-previews/algochronicle.jpg",
    lanes: ["Backend", "Full-Stack"],
    journey: "A free DSA course that grew from my own coding journal",
    problem:
      "DSA prep is scattered across platforms, hard to sustain without a plan, and progress doesn't carry over — so people start strong and quit by week two.",
    solution:
      "A free roadmap of 199 hand-picked problems across 16 levels, each with a concept lesson, an animated visualizer, and an in-browser code editor for Python, Java, and C++. Interview tags cover 419 companies, and a study plan turns your target companies, interview date, and daily time into a day-by-day schedule. Connect LeetCode and solved problems tick themselves, and spaced-repetition reviews — plus a personal memory curve — keep what you learn from fading. A Chrome extension brings it beside any LeetCode or NeetCode problem: which companies ask it, hints that unlock after an honest 20-minute try, and failed runs explained line by line.",
    learned:
      "Designing one product for very different users — first-timers, casual practicers, and people with interviews in three weeks — so the homepage, plans, and reminders adapt to each. Also real production engineering: the site was paused for exceeding Vercel's free-tier CPU limit, which forced a rebuild around page caching, idempotent background jobs, and a single-document leaderboard — repeat page loads went from ~290ms of server work to ~2ms.",
    result: "Live on the web, the App Store, and the Chrome Web Store",
    resultDetail:
      "199 problems in 16 levels, 379 tested optimal solutions, interview tags for 419 companies, and an iPhone app on the App Store (Android in testing), and a Chrome extension on the Chrome Web Store.",
    stack: [
      "Next.js",
      "TypeScript",
      "Firebase",
      "Pyodide (WASM)",
      "GitHub Actions",
      "Tailwind",
      "Capacitor (iOS)",
      "Android (TWA)",
      "Chrome Extension",
    ],
    color: "#22c55e",
    href: "https://github.com/srujanchidarla/algochronicle",
    liveHref: "https://www.algochronicle.com/",
    appStoreHref: "https://apps.apple.com/app/id6822800371",
    chromeStoreHref: "https://chromewebstore.google.com/detail/kafnjfbonhbmoibbckgbdmnkbmmaengg",
    dsaRepoHref: "https://github.com/srujanchidarla/dsa-problems",
  },
  {
    id: "studyglobal",
    title: "Study Chapter",
    tag: "EdTech · Live",
    role: "Full-stack engineer · product flow and the planning tools",
    lanes: ["Full-Stack"],
    journey: "A starting point before a country is chosen",
    problem:
      "International students get a country picked for them, then hunt for cost, applications, and discounts in separate tabs.",
    solution:
      "Study Chapter starts from subject, budget, and priorities, then holds destinations, applications, lessons, a year-one cost calculator, and student discounts.",
    learned:
      "A matcher should shortlist, not decide. Cost tools have to show the first year, and every discount has to point at the official page.",
    result: "Live as Study Chapter",
    resultDetail:
      "Compare destinations, then plan applications, year-one cost, and student discounts in one place.",
    stack: ["Next.js", "TypeScript", "API Integration"],
    color: "#3b82f6",
    liveHref: "https://studyglobalscholar.netlify.app/",
  },
] as const;

/** Display order for the work grid and case-study "next project" links. */
const PROJECT_ORDER = [
  "algochronicle",
  "campfirechai",
  "jobhuntos",
  "neocortex",
  "agriwise",
  "studyglobal",
] as const;

export const CURATED_PROJECTS = [...IMPACT_PROJECTS].sort(
  (a, b) => PROJECT_ORDER.indexOf(a.id) - PROJECT_ORDER.indexOf(b.id)
);

/** Headline numbers for the pinned project showcase on the home page. */
export const SHOWCASE_METRICS: Record<string, { value: string; label: string }[]> = {
  algochronicle: [
    { value: "199", label: "problems in 16 levels" },
    { value: "~2 ms", label: "server time, from ~290 ms" },
    { value: "419", label: "companies tagged" },
  ],
  campfirechai: [
    { value: "15+", label: "US metro hubs" },
    { value: "Live", label: "Socket.io trip chat" },
    { value: "AI", label: "Magic Paste itineraries" },
  ],
  jobhuntos: [
    { value: "100+", label: "ATS formats" },
    { value: "~2 min", label: "per application" },
    { value: "3", label: "LLM providers with failover" },
  ],
  neocortex: [
    { value: "15", label: "specialized agents" },
    { value: "6", label: "provider failover chain" },
    { value: "37+", label: "backend test suites" },
  ],
};

export type SkillStrength = "Strong" | "Comfortable" | "Foundational";

export const SKILL_CLUSTERS = [
  {
    id: "backend",
    label: "Backend",
    skills: [
      { name: "Java / Spring Boot", strength: "Strong" as SkillStrength, years: "4+ yrs learning", proof: "Cognizant · 2M+ req/day foundation", level: 82 },
      { name: "Node.js / Express", strength: "Strong" as SkillStrength, years: "3+ yrs learning", proof: "Wildmate · JobHuntOS APIs", level: 78 },
      { name: "Python / FastAPI", strength: "Comfortable" as SkillStrength, years: "Learning", proof: "Neocortex agent backend", level: 65 },
    ],
  },
  {
    id: "ai",
    label: "AI / LLM",
    skills: [
      { name: "Multi-LLM orchestration", strength: "Strong" as SkillStrength, years: "Shipped", proof: "Claude · Gemini · Groq routing", level: 80 },
      { name: "Streaming APIs (SSE)", strength: "Strong" as SkillStrength, years: "Shipped", proof: "JobHuntOS real-time analysis", level: 76 },
      { name: "Prompt + agent design", strength: "Comfortable" as SkillStrength, years: "Learning", proof: "Neocortex · 15 agents", level: 68 },
    ],
  },
  {
    id: "infra",
    label: "Networks & Infra",
    skills: [
      { name: "CI/CD (GitHub Actions)", strength: "Strong" as SkillStrength, years: "Shipped", proof: "AlgoChronicle push-to-publish", level: 78 },
      { name: "Docker / Cloud deploy", strength: "Comfortable" as SkillStrength, years: "2+ yrs learning", proof: "Cognizant · Vercel · AWS", level: 68 },
      { name: "Networks (TCP/IP, routing)", strength: "Comfortable" as SkillStrength, years: "MS coursework", proof: "BGP/OSPF · load balancing concepts", level: 62 },
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    skills: [
      { name: "React / Next.js", strength: "Strong" as SkillStrength, years: "3+ yrs learning", proof: "Wildmate · StudyGlobal · portfolio", level: 80 },
      { name: "TypeScript", strength: "Strong" as SkillStrength, years: "3+ yrs learning", proof: "Production codebases", level: 76 },
      { name: "Real-time UI", strength: "Comfortable" as SkillStrength, years: "2+ yrs learning", proof: "Socket.io · live dashboards", level: 68 },
    ],
  },
  {
    id: "cloud",
    label: "Databases & Cloud",
    skills: [
      { name: "PostgreSQL / MySQL", strength: "Strong" as SkillStrength, years: "3+ yrs learning", proof: "Enterprise + Supabase", level: 75 },
      { name: "MongoDB / Firebase", strength: "Comfortable" as SkillStrength, years: "2+ yrs learning", proof: "Wildmate · AlgoChronicle", level: 70 },
      { name: "AWS / Docker / CI", strength: "Comfortable" as SkillStrength, years: "Learning", proof: "Cloud Practitioner · GitHub Actions", level: 64 },
    ],
  },
] as const;

export const STORY_BEATS = [
  {
    year: "Roots",
    title: "Where I started",
    text: "I grew up in India with a love for sports and problem-solving. Village roots taught me resourcefulness — you figure things out with what you have. That mindset carried into how I learn code.",
    highlight: "Resourceful from day one",
  },
  {
    year: "2021",
    title: "Cognizant",
    text: "My first professional role — where I learned production isn't a tutorial. Millions of requests, on-call nights, and collaborating with engineers who knew more than me. I absorbed everything.",
    highlight: "Production foundation",
  },
  {
    year: "2024",
    title: "Masters in the US",
    text: "Moved to the US for my Master's at University of Fairfax. 4.0 GPA, featured shipped apps (Wildmate, JobHuntOS, and more), and learning never stopped.",
    highlight: "4.0 GPA · shipped while studying",
  },
  {
    year: "Now",
    title: "Still building",
    text: "MS CS complete (4.0, Aug 2026). I ship products, train most days, and keep a public DSA streak. The through-line is the same: show up, finish, learn the next thing.",
    highlight: "Always shipping, always training",
  },
] as const;

export const SPORTS = [
  "Handball",
  "Track & Field",
  "Volleyball",
  "Badminton",
  "Basketball",
  "Cricket",
  "Football",
  "Relay",
] as const;

export const HIRING_ROLES = ["Software Engineer"] as const;

export const RECRUITER_CONTACT = {
  email: SITE.email,
  linkedin: SITE.linkedin,
  github: SITE.github,
  leetcode: SITE.leetcode,
  resume: SITE.resumeUrl,
} as const;
