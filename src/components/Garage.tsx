import { useState } from "react";

type Status = "running" | "in-garage";

interface Project {
  id: string;
  name: string;
  class: string;
  description: string;
  engine: string[];
  status: Status;
  github: string;
  live?: string;
  image?: string; // path to car image e.g. "/cars/ferrari.png" — falls back to SVG if missing
}

const projects: Project[] = [
  {
    id: "hiresight",
    name: "HireSight",
    class: "F1 Class · AI Browser Extension",
    description:
      "AI co-pilot that scans job postings for real-time compatibility against your resume's extracted skills — hiring intelligence while you browse.",
    engine: ["TypeScript", "Chrome Extension API", "AI/ML"],
    status: "running",
    github: "https://github.com/Drxquantam/HireSight",
    image: "/bmw.webp",
  },
  {
    id: "repoready",
    name: "RepoReady",
    class: "Rally Class · Security Scanner",
    description:
      "Scans your zipped project for credential leaks and sensitive data before pushing to GitHub — built for developers who ship fast.",
    engine: ["JavaScript", "Node.js", "File System API"],
    status: "running",
    github: "https://github.com/Drxquantam/RepoReady",
    image: "/gwagon.webp",
  },
  {
    id: "codeflow",
    name: "CodeFlow",
    class: "Sports Class · Code Analysis Tool",
    description:
      "Static code analysis engine with an automated dry-run generator — maps your code's execution path before it touches runtime.",
    engine: ["TypeScript", "AST Parsing", "Static Analysis"],
    status: "in-garage",
    github: "https://github.com/Drxquantam/CodeFlow",
    image: "/ferrari.png", // public/ferrari.png
  },
  {
    id: "resume2role",
    name: "Resume2Role",
    class: "GT Class · Career Research Tool",
    description:
      "Research any company end-to-end before your interview — culture, tech stack, hiring signals, all surfaced in one clean dashboard.",
    engine: ["JavaScript", "Web APIs", "AI Summarization"],
    status: "in-garage",
    github: "https://github.com/Drxquantam/Resume2Role",
    image: "/gt.webp",
  },
  {
    id: "ToSpec",
    name: "Photoshop",
    class: "Utility Class · Photo resizing",
    description:
      "A simple photo resizing tool built with React and TypeScript ,  Fastapi for aspirant filling govt exam forms that have very strict specification for uploading photo or pdf.",
    engine: ["FastAPI", "Backend API", "Database Design"],
    status: "in-garage",
    github: "https://github.com/Drxquantam/ToSpec",
    image: "/defender.webp",
  },
];

function CarSVG({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 520 195"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Ground glow */}
      <ellipse cx="244" cy="190" rx="215" ry="8" fill="rgba(255,82,24,0.16)" />

      {/* Car body */}
      <path
        d="M 28 133 Q 26 105 52 90 L 118 68 Q 148 42 184 34 Q 222 24 268 24 Q 312 24 342 36 Q 370 50 390 70 Q 418 92 440 114 L 460 133 Z"
        fill="rgba(255,255,255,0.11)"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.2"
      />

      {/* Cabin window */}
      <path
        d="M 120 68 Q 150 42 184 34 Q 222 24 268 24 Q 312 24 342 36 L 316 62 Q 287 46 250 44 Q 212 42 184 56 Z"
        fill="rgba(255,255,255,0.06)"
        stroke="rgba(255,255,255,0.11)"
        strokeWidth="1"
      />

      {/* Headlight */}
      <ellipse cx="43" cy="104" rx="9" ry="5" fill="rgba(255,220,150,0.65)" />
      <ellipse cx="43" cy="104" rx="5" ry="3" fill="rgba(255,240,200,0.9)" />

      {/* Taillight */}
      <rect x="450" y="108" width="8" height="20" rx="2" fill="rgba(255,40,20,0.75)" />

      {/* Front tyre */}
      <circle cx="130" cy="155" r="37" fill="rgba(18,18,18,0.97)" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
      {/* Front rim */}
      <circle cx="130" cy="155" r="23" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
      {/* Front spokes */}
      <line x1="130" y1="132" x2="130" y2="178" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
      <line x1="107" y1="155" x2="153" y2="155" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
      <line x1="114" y1="139" x2="146" y2="171" stroke="rgba(255,255,255,0.13)" strokeWidth="1" />
      <line x1="146" y1="139" x2="114" y2="171" stroke="rgba(255,255,255,0.13)" strokeWidth="1" />
      {/* Front hub */}
      <circle cx="130" cy="155" r="6" fill="rgba(255,102,31,0.95)" />

      {/* Rear tyre */}
      <circle cx="378" cy="155" r="37" fill="rgba(18,18,18,0.97)" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
      {/* Rear rim */}
      <circle cx="378" cy="155" r="23" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
      {/* Rear spokes */}
      <line x1="378" y1="132" x2="378" y2="178" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
      <line x1="355" y1="155" x2="401" y2="155" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
      <line x1="362" y1="139" x2="394" y2="171" stroke="rgba(255,255,255,0.13)" strokeWidth="1" />
      <line x1="394" y1="139" x2="362" y2="171" stroke="rgba(255,255,255,0.13)" strokeWidth="1" />
      {/* Rear hub */}
      <circle cx="378" cy="155" r="6" fill="rgba(255,102,31,0.95)" />

      {/* Ground line */}
      <line x1="10" y1="192" x2="510" y2="192" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
    </svg>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const isRunning = status === "running";
  return (
    <span className={`garage-status-badge ${isRunning ? "garage-status-badge--running" : "garage-status-badge--parked"}`}>
      <span className={`garage-status-dot ${isRunning ? "garage-status-dot--running" : ""}`} />
      {isRunning ? "Running" : "In Garage"}
    </span>
  );
}

export function Garage() {
  const [selectedId, setSelectedId] = useState("hiresight");
  const selected = projects.find((p) => p.id === selectedId)!;

  return (
    <section
      id="garage-builds"
      className="relative min-h-screen bg-[#050505] px-5 py-28 sm:px-8 lg:px-10"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,82,24,0.07),transparent_60%)]" />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-16 text-center">
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-orange-400/70">
            Portfolio
          </span>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            The Garage
          </h2>
          <p className="mt-4 text-sm font-medium uppercase tracking-[0.22em] text-white/35">
            Every build tells a story
          </p>
        </div>

        {/* Layout: featured left, sidebar right */}
        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          {/* Featured panel */}
          <div className="garage-featured-panel">
            <div key={selectedId} className="garage-featured-content">
              {/* Top row */}
              <div className="flex items-center justify-between">
                <span className="text-[0.62rem] font-bold uppercase tracking-[0.3em] text-orange-400/65">
                  Featured Build
                </span>
                <StatusBadge status={selected.status} />
              </div>

              {/* Car display */}
              <div className="garage-car-stage">
                <div className="garage-car-spotlight" />
                {selected.image ? (
                  <img
                    src={selected.image}
                    alt={selected.name}
                    className="relative z-10 max-h-56 w-full object-contain drop-shadow-[0_8px_32px_rgba(255,82,24,0.25)]"
                  />
                ) : (
                  <CarSVG className="relative z-10 w-full max-w-lg" />
                )}
              </div>

              {/* Info */}
              <div>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.28em] text-white/38">
                  {selected.class}
                </p>
                <h3 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">
                  {selected.name}
                </h3>
                <p className="mt-4 max-w-xl text-sm leading-7 text-white/58">
                  {selected.description}
                </p>
              </div>

              {/* Engine specs */}
              <div>
                <p className="mb-3 text-[0.58rem] font-bold uppercase tracking-[0.3em] text-white/30">
                  Engine Specs
                </p>
                <div className="flex flex-wrap gap-2">
                  {selected.engine.map((tech) => (
                    <span key={tech} className="garage-tech-tag">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-3">
                <a
                  href={selected.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="garage-btn garage-btn--primary"
                >
                  Pop the Hood
                </a>
                {selected.live && (
                  <a
                    href={selected.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="garage-btn garage-btn--secondary"
                  >
                    Take a Spin
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="garage-sidebar">
            <p className="mb-4 text-[0.6rem] font-bold uppercase tracking-[0.3em] text-white/30">
              All Builds
            </p>
            <div className="flex flex-col gap-2">
              {projects.map((project, i) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setSelectedId(project.id)}
                  className={`garage-sidebar-item ${selectedId === project.id ? "garage-sidebar-item--active" : ""}`}
                >
                  <span className="garage-sidebar-num">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="text-sm font-semibold text-white/85">
                      {project.name}
                    </p>
                    <p className="mt-0.5 truncate text-[0.6rem] font-medium uppercase tracking-[0.15em] text-white/35">
                      {project.class.split("·")[1]?.trim() ?? project.class}
                    </p>
                  </div>
                  <span
                    className={`size-2 shrink-0 rounded-full ${
                      project.status === "running"
                        ? "bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.55)]"
                        : "bg-white/18"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
