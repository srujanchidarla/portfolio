/** Content for the 2027 vision board at /2027: the draggable cards and the story sections below them. */

export type VisionTone = "pink" | "yellow" | "blue" | "green" | "red" | "purple";

export type VisionScene = {
  id: string;
  part: "work" | "life";
  /** Torn label on the card */
  label: string;
  /** Short line under the photo */
  caption: string;
  /** Text on the back of the flipped card */
  back: string;
  tone: VisionTone;
  /** Position and size on the 3:2 board, in percent of its width/height */
  board: { left: number; top: number; width: number; rotate: number };
  image: { src: string; alt: string; ratio: string; position?: string; unoptimized?: boolean };
  story: {
    title: string;
    lead: string;
    now: string[];
    plan: string[];
    doneWhen: string;
    link?: { href: string; label: string };
    /** Optional photo collage shown instead of the single image in the story section */
    gallery?: { src: string; alt: string; caption: string }[];
  };
};

export const VISION_SCENES: VisionScene[] = [
  {
    id: "day-one",
    part: "work",
    label: "Day One",
    caption: "Full-time software engineer",
    back: "Badge on, laptop open, my first PR shipped to production, on a team that builds real things.",
    tone: "yellow",
    board: { left: 3.5, top: 6, width: 17, rotate: -4 },
    image: { src: "/images/IMG_5502.jpg", alt: "Srujan coding on a laptop in a café", ratio: "4 / 5", position: "center 30%" },
    story: {
      title: "My first day as a full-time software engineer",
      lead: "This is the scene I picture most. A new badge, a laptop, a team that ships, and a pull request that makes it all the way to production in my first weeks. Backend, platform, full-stack or AI: what matters is real users and real ownership.",
      now: [
        "M.S. Computer Science, University of Fairfax, August 2026, 4.0 GPA",
        "3+ years in production: Spring Boot microservices at 2M+ requests a day and 99.9% uptime at Cognizant",
        "Full-stack internship at WalletGyde building fintech features on Next.js and Supabase",
      ],
      plan: [
        "Apply with a resume tailored to each role: backend, platform, full-stack and AI",
        "Keep system design and DSA sharp with weekly practice",
        "Ship my first production PR within my first month on the team",
      ],
      doneWhen: "An offer letter is signed and my first merged PR is running in production.",
      link: { href: "/", label: "See my experience" },
    },
  },
  {
    id: "mcp-scope",
    part: "work",
    label: "mcp-scope",
    caption: "First outside contributor",
    back: "Someone I've never met opens a pull request and I merge it. Open source that other engineers actually use.",
    tone: "blue",
    board: { left: 20, top: 37, width: 26, rotate: 2 },
    image: { src: "/open-source/mcp-scope-demo.gif", alt: "mcp-scope showing a live timeline of MCP tool calls", ratio: "16 / 9", unoptimized: true },
    story: {
      title: "mcp-scope gets its first outside contributor",
      lead: "I built mcp-scope because debugging an AI agent meant guessing what it sent to its tools. It sits between the agent and an MCP server, passes every byte through unchanged, and shows the whole conversation as a live timeline, with replay for the call that failed.",
      now: [
        "Published on npm as @srujanchidarla/mcp-scope, MIT licensed",
        "0 runtime dependencies, 19 automated tests, CI across 3 operating systems × 3 Node versions",
        "Works with Claude Code, Cursor, VS Code, Claude Desktop, Windsurf and Codex CLI",
      ],
      plan: [
        "Label good first issues and write a clear contributing guide",
        "Build the follow-up MCP tools on my roadmap",
        "Write up real debugging sessions so engineers who need it can find it",
      ],
      doneWhen: "A pull request from someone I've never met is reviewed, merged and released.",
      link: { href: "/open-source/mcp-scope", label: "Read about mcp-scope" },
    },
  },
  {
    id: "algochronicle",
    part: "work",
    label: "AlgoChronicle",
    caption: "10,000 learners",
    back: "A free DSA platform on web, Android and iOS that helps 10,000 people walk into interviews ready.",
    tone: "green",
    board: { left: 48, top: 36, width: 22, rotate: -3 },
    image: { src: "/project-pages/algochronicle-today.jpg", alt: "AlgoChronicle's daily practice screen", ratio: "16 / 10", position: "top" },
    story: {
      title: "AlgoChronicle helps 10,000 learners",
      lead: "I built AlgoChronicle so that preparing for technical interviews doesn't depend on paying for it. It started as a log of my own practice and grew into a free platform anyone can learn from.",
      now: [
        "A 198-problem roadmap with an in-browser editor that runs Python, Java and C++",
        "Live on the web, Android and iOS",
        "Fixed a Vercel CPU-limit outage with time-based caching and idempotent jobs, cutting server time per page from ~290 ms to ~2 ms",
      ],
      plan: [
        "Share it with student communities and university career centers",
        "Add new problems and walkthroughs every week",
        "Watch where learners get stuck on the roadmap and fix those parts first",
      ],
      doneWhen: "10,000 people are learning on AlgoChronicle.",
      link: { href: "https://www.algochronicle.com", label: "Open AlgoChronicle" },
    },
  },
  {
    id: "study-build",
    part: "work",
    label: "Study & build",
    caption: "Tools, sites, apps",
    back: "Keep learning every week and keep shipping: developer tools, websites and apps that people actually open.",
    tone: "yellow",
    board: { left: 20, top: 68, width: 15, rotate: -3 },
    image: { src: "/images/hero.jpg", alt: "Srujan working on a laptop with a coffee", ratio: "1 / 1", position: "center 35%" },
    story: {
      title: "Keep studying, keep building",
      lead: "Graduating didn't end the studying. The engineers I've learned the most from keep learning on purpose, and they learn fastest by building something real with what they've just read.",
      now: [
        "Products shipped end to end: JobHuntOS on the Chrome Web Store, AlgoChronicle, Wildmate and mcp-scope",
        "AWS Cloud Practitioner, plus courses in generative AI, prompt engineering and networking",
        "Building every day with Claude Code, Cursor and Codex",
      ],
      plan: [
        "One focus each quarter: distributed systems, networking, cloud and AI systems",
        "Ship something every month, even a small tool or site",
        "Write up what I learn on this site's Writing page",
      ],
      doneWhen: "Twelve months, twelve things shipped.",
      link: { href: "/writing", label: "Read my writing" },
    },
  },
  {
    id: "badminton",
    part: "life",
    label: "Badminton",
    caption: "Bronze → gold",
    back: "Third place last time, with a medal to prove it. In 2027 I'm back on court every week, chasing the top step.",
    tone: "red",
    board: { left: 81, top: 6.5, width: 16, rotate: 4 },
    image: {
      src: "/images/vision/badminton-bronze.jpg",
      alt: "Srujan and his doubles partner wearing third-place badminton medals",
      ratio: "4 / 5",
      position: "center 20%",
    },
    story: {
      title: "From bronze to gold",
      lead: "At our last tournament my doubles partner and I finished third. That bronze medal is on this board as proof the podium is within reach, and as a reminder that there are two steps left to climb.",
      now: [
        "Third place in doubles, medals around both our necks",
        "A multi-sport athlete since school, with state-level medals",
      ],
      plan: [
        "Play every week, with drills for footwork and the net game",
        "Enter local tournaments throughout the year",
        "Build the fitness to win the long rallies at the end of a match",
      ],
      doneWhen: "We're standing on the top step.",
    },
  },
  {
    id: "fitness",
    part: "life",
    label: "Fitness",
    caption: "Calisthenics, every week",
    back: "Strength I build with my own bodyweight: pull-ups, dips and the discipline that carries into the code.",
    tone: "purple",
    board: { left: 80, top: 40, width: 14, rotate: -4 },
    image: { src: "/media/gym-mindset.jpg", alt: "Srujan sitting in a gym under a quote about climbing walls", ratio: "4 / 5", position: "center 40%" },
    story: {
      title: "Calisthenics, every week",
      lead: "The gym is where I practise discipline when nobody is watching. Calisthenics keeps it simple: my bodyweight, a bar and a plan. The quote on that wall says it well: if you run into a wall, figure out how to climb it.",
      now: [
        "Muscle-ups are in the bag: now working on a freestanding handstand",
        "Training as a hybrid athlete: strength, running and sport",
        "Gym sessions built around the same consistency I bring to code",
      ],
      plan: [
        "Three calisthenics sessions a week: pull-ups, dips, push-ups and core",
        "Hold a freestanding handstand for 30 seconds, then start handstand push-ups",
        "Treat sleep and recovery as part of the plan",
      ],
      doneWhen: "A 30-second freestanding handstand, and a year of weeks without skipping.",
    },
  },
  {
    id: "eat-well",
    part: "life",
    label: "Eat well",
    caption: "Fuel the work",
    back: "Real food, home-cooked meals, enough water and sleep: the fuel behind the training and the code.",
    tone: "blue",
    board: { left: 79.5, top: 79.5, width: 12, rotate: 3 },
    image: {
      src: "/images/vision/food/avocado-egg-toast.jpg",
      alt: "Two slices of toast, one with mashed avocado and one with a fried egg",
      ratio: "4 / 3",
      position: "center 40%",
    },
    story: {
      title: "Eat well, stay healthy",
      lead: "Training only works if what I eat keeps up with it. Long coding days make it easy to skip meals and run on coffee, so in 2027 food, water and sleep get the same planning as everything else on this board.",
      now: [
        "Already cooking at home: dal with spinach, chicken curry, avocado toast, overnight oats and sweet potato",
        "Eggs on almost every plate: protein first, every meal",
        "Coffee is still a constant on long coding days: it's in two of the photos on this page",
      ],
      plan: [
        "Cook most meals at home, with protein and vegetables in every one",
        "Meal-prep on Sundays so busy weekdays still have real food",
        "Drink enough water, sleep 7–8 hours, and book a yearly check-up",
      ],
      doneWhen: "Healthy habits that last the whole year, not just January.",
      gallery: [
        {
          src: "/images/vision/food/dal-spinach-eggs.jpg",
          alt: "Rice with dal and spinach, spiced potatoes and three boiled eggs",
          caption: "Dal, spinach & eggs",
        },
        {
          src: "/images/vision/food/avocado-egg-toast.jpg",
          alt: "Toast with mashed avocado next to toast with a fried egg",
          caption: "Avocado & egg toast",
        },
        {
          src: "/images/vision/food/overnight-oats-berries.jpg",
          alt: "Overnight oats with strawberries and blueberries",
          caption: "Oats & berries",
        },
        {
          src: "/images/vision/food/chicken-curry-eggs.jpg",
          alt: "Chicken curry with rice and two boiled eggs",
          caption: "Chicken curry & eggs",
        },
        {
          src: "/images/vision/food/sweet-potato-eggs.jpg",
          alt: "Boiled sweet potato slices and halved boiled eggs",
          caption: "Sweet potato & eggs",
        },
      ],
    },
  },
  {
    id: "trek",
    part: "life",
    label: "Trek more",
    caption: "More trails, more summits",
    back: "Weekends on the trail: new peaks, early starts, and the view from the top that makes every climb worth it.",
    tone: "green",
    board: { left: 3, top: 52, width: 15, rotate: 3 },
    image: {
      src: "/images/vision/trek-summit.jpg",
      alt: "Srujan with arms wide on top of a rock pinnacle above a forested valley",
      ratio: "3 / 4",
      position: "center 30%",
    },
    story: {
      title: "More trails, more summits",
      lead: "Sitting on top of that rock with my arms out is one of my favourite feelings: tired legs, a huge valley below, and a completely quiet head. I want a lot more of those days in 2027.",
      now: [
        "Hiking whenever I get a free weekend",
        "Adding photos and reviews of every trail to Google Maps as a Local Guide",
      ],
      plan: [
        "A new trail every month",
        "One bigger summit hike each season",
        "Leave no trace, and post every trail on Maps for the next hiker",
      ],
      doneWhen: "Twelve new trails are logged.",
    },
  },
  {
    id: "explore",
    part: "life",
    label: "Explore the USA",
    caption: "New states, new maps",
    back: "More road trips, lakes and national parks, a new city to call home, and Local Guide Level 10 along the way.",
    tone: "pink",
    board: { left: 60, top: 64, width: 14, rotate: 3 },
    image: {
      src: "/images/vision/explore-lake.jpg",
      alt: "Srujan sitting on a rock beside a mountain lake under low clouds",
      ratio: "3 / 4",
      position: "center 60%",
    },
    story: {
      title: "See more of the USA",
      lead: "Mountain lakes, peaks in the clouds, cities I haven't walked yet. I'm open to relocating anywhere in the US for the right role, and wherever I land, I want to explore it properly.",
      now: [
        "Google Maps Local Guide Level 9, with 11,000+ contributions and 85M+ views",
        "Open to relocating anywhere in the US",
      ],
      plan: [
        "A new state or national park every quarter",
        "Settle into a new city and learn it neighborhood by neighborhood",
        "Reach Local Guide Level 10 (100,000 points)",
      ],
      doneWhen: "New states on my map, and Level 10 on my profile.",
    },
  },
];

export const VISION_LIST = [
  "Offer letter signed",
  "First outside PR merged",
  "10,000 learners",
  "Badminton gold",
  "New summits & states",
  "Eat well, sleep well",
] as const;
