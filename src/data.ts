// ─────────────────────────────────────────────────────────────
//  All portfolio content lives here. Edit this file to update
//  skills, projects, experience and links — the UI follows.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: "Dhruv Rai",
  callsign: "DRX-QUANTUM",
  role: "Full-Stack & Backend Engineer",
  tagline: "I build software the way race teams build cars — fast, precise, and engineered to hold up under load.",
  location: "New Delhi, India",
  university: "NSUT · B.Tech CSE",
  team: "Credgenics",
  licenseNo: "NSUT-CSE-2027",
  email: "dhruvrai05@gmail.com",
  github: "https://github.com/Drxquantam",
  linkedin: "https://www.linkedin.com/in/dhruv-rai-2b4a8b281/",
  resume: "/resume.pdf",
  // Drop a photo at public/driver.jpg and it shows on the ID card.
  photo: "/driver.jpg",
};

export type CategoryId =
  | "engine"
  | "bodywork"
  | "chassis"
  | "fuel"
  | "ecu"
  | "pitcrew"
  | "telemetry";

export interface Category {
  id: CategoryId;
  part: string; // race-car part name
  label: string; // what it actually is
  color: string; // accent hex
}

export const categories: Category[] = [
  { id: "engine", part: "Engine", label: "Languages", color: "#ff5a1f" },
  { id: "chassis", part: "Chassis", label: "Backend", color: "#a3e635" },
  { id: "bodywork", part: "Bodywork", label: "Frontend", color: "#22d3ee" },
  { id: "fuel", part: "Fuel System", label: "Databases", color: "#facc15" },
  { id: "ecu", part: "ECU", label: "System Design", color: "#e879f9" },
  { id: "pitcrew", part: "Pit Crew", label: "Tools & Testing", color: "#60a5fa" },
  { id: "telemetry", part: "Telemetry", label: "CS Fundamentals", color: "#f472b6" },
];

export interface Skill {
  id: string;
  name: string;
  category: CategoryId;
  level: number; // 0-100, self-rated
  tier: "S" | "A" | "B";
  blurb: string;
  usedFor: string[];
}

export const skills: Skill[] = [
  // ENGINE — languages
  {
    id: "cpp",
    name: "C++",
    category: "engine",
    level: 90,
    tier: "S",
    blurb: "Where I learned to think about performance. 400+ LeetCode problems solved in C++ (216 medium, 65 hard).",
    usedFor: ["DSA & problem solving", "OptLens (C compiler testing)", "OOP fundamentals"],
  },
  {
    id: "python",
    name: "Python",
    category: "engine",
    level: 90,
    tier: "S",
    blurb: "My backend language. FastAPI services, test frameworks, and a Python 3.12 migration of a production MongoDB client library.",
    usedFor: ["FastAPI services", "Motor 3.x / PyMongo 4.x migration", "OptLens · ToSpec"],
  },
  {
    id: "javascript",
    name: "JavaScript",
    category: "engine",
    level: 85,
    tier: "A",
    blurb: "The language of the web and of Node.js — browser tools, Express backends and everything in between.",
    usedFor: ["ToSpec browser tool", "Node / Express APIs", "RepoReady scanner"],
  },
  {
    id: "typescript",
    name: "TypeScript",
    category: "engine",
    level: 82,
    tier: "A",
    blurb: "Type-safe frontends. Lean Log's Hindi/English voice parser is pure TypeScript — and so is this site.",
    usedFor: ["Lean Log", "HireSight", "CodeFlow", "This portfolio"],
  },

  // CHASSIS — backend
  {
    id: "fastapi",
    name: "FastAPI",
    category: "chassis",
    level: 88,
    tier: "S",
    blurb: "Typed, async Python APIs. Built a framework of 50+ test suites validating 5 internal libraries on Python 3.12.",
    usedFor: ["Credgenics test framework", "ToSpec API", "OptLens"],
  },
  {
    id: "node",
    name: "Node.js",
    category: "chassis",
    level: 80,
    tier: "A",
    blurb: "JavaScript on the server — REST APIs, file processing and integrations.",
    usedFor: ["Resume2Role API", "RepoReady"],
  },
  {
    id: "express",
    name: "Express.js",
    category: "chassis",
    level: 78,
    tier: "A",
    blurb: "Lightweight routing and middleware for Node backends.",
    usedFor: ["Resume2Role API"],
  },
  {
    id: "rest",
    name: "REST APIs",
    category: "chassis",
    level: 88,
    tier: "S",
    blurb: "Designing, consuming and load-testing HTTP APIs end to end.",
    usedFor: ["Every full-stack build", "API load testing"],
  },
  {
    id: "jwt",
    name: "JWT Auth",
    category: "chassis",
    level: 78,
    tier: "A",
    blurb: "Stateless token auth for APIs — login flows, protected routes and role checks.",
    usedFor: ["Full-stack apps"],
  },

  // BODYWORK — frontend
  {
    id: "react",
    name: "React",
    category: "bodywork",
    level: 88,
    tier: "S",
    blurb: "Component-driven UIs — a voice-first PWA, dashboards and this 3D portfolio.",
    usedFor: ["Lean Log", "OptLens", "HireVoid", "This portfolio"],
  },
  {
    id: "htmlcss",
    name: "HTML & CSS",
    category: "bodywork",
    level: 88,
    tier: "S",
    blurb: "Semantic markup, layout and animation. ToSpec's zero-install browser tool is plain HTML, CSS and JS.",
    usedFor: ["ToSpec", "Portfolio"],
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    category: "bodywork",
    level: 85,
    tier: "A",
    blurb: "My default for shipping polished interfaces quickly.",
    usedFor: ["Lean Log", "Portfolio"],
  },
  {
    id: "pwa",
    name: "PWA / Service Workers",
    category: "bodywork",
    level: 75,
    tier: "A",
    blurb: "Installable, offline-first apps with Workbox caching — Lean Log works with zero signal in a gym basement.",
    usedFor: ["Lean Log"],
  },

  // FUEL — databases
  {
    id: "postgres",
    name: "PostgreSQL",
    category: "fuel",
    level: 82,
    tier: "A",
    blurb: "Relational store for ToSpec presets (SQLAlchemy + asyncpg) and HireVoid.",
    usedFor: ["ToSpec", "HireVoid"],
  },
  {
    id: "mysql",
    name: "MySQL",
    category: "fuel",
    level: 75,
    tier: "B",
    blurb: "Relational design for systems with many related entities.",
    usedFor: ["Hospital Management System"],
  },
  {
    id: "mongodb",
    name: "MongoDB",
    category: "fuel",
    level: 82,
    tier: "A",
    blurb: "Migrated an internal MongoDB client library (Motor 2.x → 3.x / PyMongo 4.x) with a backward-compatible layer so existing callers kept working.",
    usedFor: ["Credgenics MongoDB library", "Resume2Role"],
  },
  {
    id: "indexeddb",
    name: "IndexedDB",
    category: "fuel",
    level: 75,
    tier: "A",
    blurb: "Local-first storage in the browser via Dexie, with JSON backup and import.",
    usedFor: ["Lean Log"],
  },

  // ECU — system design
  {
    id: "lld",
    name: "Low-Level Design",
    category: "ecu",
    level: 80,
    tier: "A",
    blurb: "Object-oriented design with SOLID principles and design patterns — clean, testable modules.",
    usedFor: ["OOD", "SOLID", "Design patterns"],
  },
  {
    id: "apidesign",
    name: "REST API Design",
    category: "ecu",
    level: 82,
    tier: "A",
    blurb: "Resource modelling, versioning, validation and rate limiting for APIs people can depend on.",
    usedFor: ["ToSpec API", "OptLens job API"],
  },

  // PIT CREW — tools & testing
  {
    id: "git",
    name: "Git & GitHub",
    category: "pitcrew",
    level: 88,
    tier: "S",
    blurb: "Version control for everything I build.",
    usedFor: ["Every project"],
  },
  {
    id: "docker",
    name: "Docker",
    category: "pitcrew",
    level: 78,
    tier: "A",
    blurb: "One-command stacks with Docker Compose, and locked-down sandboxes that run untrusted code.",
    usedFor: ["OptLens sandbox", "ToSpec"],
  },
  {
    id: "kafka",
    name: "Kafka",
    category: "pitcrew",
    level: 70,
    tier: "B",
    blurb: "Analyzed Kafka consumer lag and drain time across 2 queues at Credgenics.",
    usedFor: ["Credgenics consumer analysis", "FloGaurd"],
  },
  {
    id: "k6",
    name: "k6",
    category: "pitcrew",
    level: 80,
    tier: "A",
    blurb: "Load, spike and soak tests on a backend API — found a breaking point at 59 concurrent VUs and recommended a safe range of 30 VUs.",
    usedFor: ["get_loan_details load testing"],
  },
  {
    id: "grafana",
    name: "Grafana",
    category: "pitcrew",
    level: 75,
    tier: "A",
    blurb: "p95/p99 latency dashboards to find exactly where an API starts to break.",
    usedFor: ["Performance telemetry"],
  },
  {
    id: "pytest",
    name: "pytest",
    category: "pitcrew",
    level: 80,
    tier: "A",
    blurb: "Python test suites for services and libraries, from unit tests to integration runs.",
    usedFor: ["Credgenics test framework", "OptLens"],
  },
  {
    id: "vitest",
    name: "Vitest",
    category: "pitcrew",
    level: 78,
    tier: "A",
    blurb: "78 unit tests covering Lean Log's core logic — voice parser, split rotation and progress maths.",
    usedFor: ["Lean Log"],
  },
  {
    id: "deploy",
    name: "Vercel · Netlify · Render",
    category: "pitcrew",
    level: 82,
    tier: "A",
    blurb: "Shipping frontends and backends to production.",
    usedFor: ["Lean Log", "HireVoid", "HireSight", "CodeFlow"],
  },
  {
    id: "aws",
    name: "AWS Amplify",
    category: "pitcrew",
    level: 60,
    tier: "B",
    blurb: "Hosting and deploying web apps on AWS.",
    usedFor: ["Deployments"],
  },

  // TELEMETRY — CS fundamentals
  {
    id: "dsa",
    name: "DSA",
    category: "telemetry",
    level: 88,
    tier: "S",
    blurb: "Data structures and algorithms — 400+ LeetCode problems solved in C++.",
    usedFor: ["Problem solving", "Interviews"],
  },
  {
    id: "complexity",
    name: "Complexity Analysis",
    category: "telemetry",
    level: 82,
    tier: "A",
    blurb: "Big-O reasoning — knowing how code behaves before it ever runs at scale.",
    usedFor: ["Problem solving", "Performance work"],
  },
  {
    id: "oop",
    name: "OOP",
    category: "telemetry",
    level: 85,
    tier: "A",
    blurb: "Clean abstractions and modular design.",
    usedFor: ["C++ projects", "Low-level design"],
  },
  {
    id: "os",
    name: "Operating Systems",
    category: "telemetry",
    level: 75,
    tier: "B",
    blurb: "Processes, scheduling, memory — what happens under the hood.",
    usedFor: ["Coursework", "OptLens sandboxing"],
  },
  {
    id: "dbms",
    name: "DBMS",
    category: "telemetry",
    level: 82,
    tier: "A",
    blurb: "Normalisation, transactions, indexing — the theory behind the fuel system.",
    usedFor: ["Schema design"],
  },
  {
    id: "stats",
    name: "Statistics",
    category: "telemetry",
    level: 72,
    tier: "B",
    blurb: "Reading percentiles and distributions — p95/p99 latency is statistics in disguise.",
    usedFor: ["Load-test analysis"],
  },
];

export type ProjectStatus = "live" | "built" | "in-progress";

export interface Project {
  id: string;
  name: string;
  class: string;
  tagline: string;
  highlights: string[];
  stack: string[];
  status: ProjectStatus;
  github: string;
  live?: string;
  image?: string;
  accent: string;
}

export const projects: Project[] = [
  {
    id: "leanlog",
    name: "Lean Log",
    class: "Hypercar · Voice-First Gym Tracker (PWA)",
    tagline: "Log your sets by voice — in Hindi, English or Hinglish — even with no signal.",
    highlights: [
      "Offline-first PWA used daily by a group of gym-goers; Workbox caching on Netlify",
      "Voice logging: a TypeScript parser turns \"bees kilo dus reps\" into structured sets",
      "6-day split rotation, progressive overload tracking, rest timer and streaks",
      "IndexedDB storage, hand-rolled SVG charts, 78 Vitest unit tests",
    ],
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Dexie", "Web Speech API", "PWA", "Vitest"],
    status: "live",
    github: "https://github.com/Drxquantam/LeanLog",
    live: "https://healthx-fy99.netlify.app/",
    image: "/shots/leanlog.png",
    accent: "#ff5a1f",
  },
  {
    id: "optlens",
    name: "OptLens",
    class: "F1 Class · Compiler Differential Testing",
    tagline: "See what GCC and Clang's optimizers did to your C program — and whether it changed its behaviour.",
    highlights: [
      "Compiles with GCC 13 and Clang 18 at -O0/-O2/-O3 and compares all six behaviours",
      "Every binary runs in a locked-down Docker sandbox (no network, read-only)",
      "ASan, UBSan and MSan builds explain each mismatch: your bug or the compiler's",
    ],
    stack: ["Python", "FastAPI", "React", "TypeScript", "Docker", "C"],
    status: "built",
    github: "https://github.com/Drxquantam/OptLens",
    image: "/shots/optlens.svg",
    accent: "#e879f9",
  },
  {
    id: "tospec",
    name: "ToSpec",
    class: "Utility Class · Exam Photo Compliance",
    tagline: "Exam photos and signatures that pass the portal's checks — first try.",
    highlights: [
      "Presets for IBPS, SSC and UPSC encoded from the official notification PDFs",
      "px ↔ cm ↔ DPI ↔ KB conversion, iterative JPEG quality search and DPI metadata patching",
      "FastAPI backend with Pillow, SQLAlchemy + asyncpg over PostgreSQL, batch ZIP export",
    ],
    stack: ["HTML", "CSS", "JavaScript", "Python", "FastAPI", "PostgreSQL"],
    status: "live",
    github: "https://github.com/Drxquantam/ToSpec",
    live: "https://drxquantam.github.io/ToSpec/",
    image: "/shots/tospec.png",
    accent: "#f472b6",
  },
  {
    id: "hirevoid",
    name: "HireVoid",
    class: "Sports Class · Job Application Tracker",
    tagline: "Your inbox becomes a job-hunt dashboard — automatically.",
    highlights: [
      "Syncs Gmail via read-only OAuth 2.0 to detect and track application emails",
      "Groq AI pipeline classifies applications into Applied, Interview, Offer and Rejected",
      "Kanban board UI with manual entry and real-time sync",
    ],
    stack: ["React", "TypeScript", "Python", "FastAPI", "PostgreSQL", "Groq AI", "Gmail API"],
    status: "live",
    github: "https://github.com/Drxquantam/HireVoid",
    live: "https://hire-void-rho.vercel.app",
    image: "/f1.1.jfif",
    accent: "#ff5a1f",
  },
  {
    id: "hiresight",
    name: "HireSight",
    class: "Touring Class · AI Browser Extension",
    tagline: "AI insights into company hiring compatibility while you browse.",
    highlights: [
      "Scans job postings for real-time compatibility with your resume's extracted skills",
      "Hiring intelligence surfaced right inside the browser",
    ],
    stack: ["TypeScript", "Chrome Extension API", "AI"],
    status: "live",
    github: "https://github.com/Drxquantam/HireSight",
    live: "https://hire-sight-eta.vercel.app",
    image: "/bmw.webp",
    accent: "#e879f9",
  },
  {
    id: "codeflow",
    name: "CodeFlow",
    class: "Rally Class · Code Analysis",
    tagline: "See your code's execution path before it hits runtime.",
    highlights: ["Static code analysis engine", "Automated dry-run generator that maps execution paths"],
    stack: ["TypeScript", "AST Parsing", "Static Analysis"],
    status: "live",
    github: "https://github.com/Drxquantam/CodeFlow",
    live: "https://code-flow-psi.vercel.app",
    image: "/ferrari.png",
    accent: "#facc15",
  },
  {
    id: "resume2role",
    name: "Resume2Role",
    class: "Endurance Class · AI Company Research",
    tagline: "Know the company before the interview knows you.",
    highlights: [
      "AI interview-prep platform surfacing a company's work, values and hiring expectations",
      "Gemini API scores your resume against a selected role",
    ],
    stack: ["React", "Node.js", "Express", "MongoDB", "Gemini API"],
    status: "built",
    github: "https://github.com/Drxquantam/Resume2Role",
    image: "/gt.webp",
    accent: "#22d3ee",
  },
  {
    id: "repoready",
    name: "RepoReady",
    class: "Off-Road Class · Security Scanner",
    tagline: "Catch leaked secrets before you push.",
    highlights: ["Scans a zipped project for credential leaks and sensitive data", "Built for developers who ship fast"],
    stack: ["JavaScript", "Node.js"],
    status: "built",
    github: "https://github.com/Drxquantam/RepoReady",
    image: "/gwagon.webp",
    accent: "#60a5fa",
  },
];

// Other repos — shown as a compact "in the shop" list.
export const otherRepos = [
  { name: "FloGaurd (Kafka lib)", lang: "Java", url: "https://github.com/Drxquantam/FloGaurd" },
  { name: "TNP Alert Automation", lang: "n8n", url: "https://github.com/Drxquantam/TNP_ALERT_AUTOMATION" },
  { name: "Drone Imagery Object Detection", lang: "Python", url: "https://github.com/Drxquantam/Drone-Imagery-Object-Detection" },
  { name: "Hospital Management System", lang: "JavaScript", url: "https://github.com/Drxquantam/Hospital-Management-System-Project-" },
  { name: "Smart Traffic Light Control (ML)", lang: "ML", url: "https://github.com/Drxquantam/Smart-Traffic-LightControl--ML" },
];

export interface Lap {
  id: string;
  when: string;
  title: string;
  org: string;
  kind: "work" | "edu" | "life";
  points: string[];
  metric?: { value: string; label: string };
  compact?: boolean; // small one-line card
}

export const laps: Lap[] = [
  {
    id: "credgenics",
    when: "Jun 2026 — Aug 2026",
    title: "Technology Intern",
    org: "Credgenics · Noida",
    kind: "work",
    metric: { value: "59", label: "VU breaking point found" },
    points: [
      "Load-tested the get_loan_details API with k6 load, spike and soak tests and Grafana p95/p99 dashboards — breaking point at 59 VUs, safe range of 30 VUs",
      "Analyzed Kafka consumer lag and drain time across 2 queues",
      "Worked on the Python 3.12 migration of the internal MongoDB client library (Motor 2.x → 3.x / PyMongo 4.x) with a backward-compatible layer",
      "Built a FastAPI framework of 50+ test suites validating 5 internal libraries (Redis, Kafka, PostgreSQL, observability, auth)",
    ],
  },
  {
    id: "nsut",
    when: "2023 — 2027",
    title: "B.Tech, Computer Science",
    org: "Netaji Subhas University of Technology, New Delhi",
    kind: "edu",
    metric: { value: "8.05", label: "CGPA" },
    points: ["DSA, DBMS, OOP, OS, Statistics"],
  },
  {
    id: "class12",
    when: "2023",
    title: "Class XII · AISSCE (CBSE)",
    org: "Birla Vidya Niketan, New Delhi",
    kind: "edu",
    metric: { value: "93.6%", label: "Class XII" },
    points: [],
  },
  {
    id: "class10",
    when: "2021",
    title: "Class X · AISSE (CBSE)",
    org: "Birla Vidya Niketan",
    kind: "edu",
    metric: { value: "95.6%", label: "Class X" },
    points: [],
    compact: true,
  },
  {
    id: "offtrack",
    when: "Off track",
    title: "LeetCode & Badminton",
    org: "400+ problems solved · former district badminton player",
    kind: "life",
    points: ["Solved 400+ LeetCode problems in C++ (216 medium, 65 hard)", "Competed in badminton tournaments including BornToPlay (B2B)"],
  },
];
