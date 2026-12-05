import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { categories, laps, otherRepos, profile, projects, skills, type CategoryId, type Project, type Skill } from "../data";
import type { CarStatus, View } from "../scene/GarageScene";
import { Label, Seg, Typed } from "./ui";

/* ── HOME ─────────────────────────────────────────────── */
export function HomeView({ car, go }: { car: CarStatus; go: (v: View) => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-between">
      {/* label floating by the car */}
      <div className="t-xs mt-[14vh] flex flex-col items-center gap-1 text-center">
        <span>DR-01</span>
        <span className="dim">full-stack prototype</span>
        <span className="h-10 w-px bg-white/40" />
      </div>

      {car.state === "missing" && (
        <div className="panel t-xs pointer-events-auto max-w-sm p-4 text-center leading-5">
          <p>vehicle not found</p>
          <p className="dim mt-1">place a model at /public/car.glb to load it on the platform</p>
        </div>
      )}
      {car.state === "error" && (
        <div className="panel t-xs pointer-events-auto max-w-md p-4 text-center leading-5">
          <p>3d system error</p>
          <p className="dim mt-1 normal-case tracking-normal">{car.message}</p>
        </div>
      )}
      {car.state === "loading" && <p className="t-xs dim">loading vehicle asset... {car.progress}%</p>}

      <div className="pointer-events-auto flex max-w-2xl flex-col items-center gap-5 pb-2 text-center">
        <p className="t-sm leading-6">
          <Typed text="I build AI-powered software engineered like performance machines — fast, precise and built to hold up under load." />
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button className="btn btn--solid" onClick={() => go("projects")}>
            view projects
          </button>
          <button className="btn" onClick={() => go("skills")}>
            inspect systems
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── SKILLS ───────────────────────────────────────────── */
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
function buildsFor(skill: Skill) {
  const whole = norm(skill.name);
  const parts = skill.name.toLowerCase().split(/[\s·&.,/]+/).map(norm).filter((t) => t.length >= 3);
  return projects.filter((p) => p.stack.some((s) => norm(s) === whole || parts.includes(norm(s))));
}

function SkillBox({ skill, onClose, go }: { skill: Skill; onClose: () => void; go: (v: View) => void }) {
  const cat = categories.find((c) => c.id === skill.category)!;
  const builds = buildsFor(skill);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.innerWidth <= 900) ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [skill.id]);
  return (
    <div ref={ref} key={skill.id} className="expand panel pointer-events-auto w-full p-4 sm:w-[340px]">
      <div className="expand-content">
        <div className="flex items-start justify-between">
          <div>
            <p className="t-xs dim">
              {cat.part} // {cat.label}
            </p>
            <h3 className="mt-1 font-logo text-lg uppercase">{skill.name}</h3>
          </div>
          <button onClick={onClose} className="t-xs border border-white/30 px-2 py-1 hover:bg-white hover:text-black" aria-label="Close">
            esc
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            ["output", `${skill.level}%`],
            ["tier", skill.tier],
            ["builds", String(builds.length).padStart(2, "0")],
          ].map(([k, v]) => (
            <div key={k} className="border border-white/15 p-2">
              <p className="t-xs dim">{k}</p>
              <p className="mt-1 font-logo text-base">{v}</p>
            </div>
          ))}
        </div>
        <div className="mt-3">
          <Seg value={skill.level} n={20} />
        </div>

        <p className="mt-4 text-[0.78rem] leading-6 text-white/80">
          <Typed text={skill.blurb} delay={250} />
        </p>

        <Label>
          <span className="mt-4 block">deployed in</span>
        </Label>
        <ul className="space-y-1 text-[0.75rem]">
          {skill.usedFor.map((u) => (
            <li key={u} className="flex gap-2">
              <span className="dim">&gt;</span>
              {u}
            </li>
          ))}
        </ul>

        {builds.length > 0 && (
          <>
            <Label>
              <span className="mt-4 block">linked builds</span>
            </Label>
            <div className="flex flex-wrap gap-1.5">
              {builds.map((b) => (
                <button
                  key={b.id}
                  className="tag hover:bg-white hover:text-black"
                  onClick={() => {
                    sessionStorage.setItem("build", b.id);
                    go("projects");
                  }}
                >
                  {b.name}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function SkillsView({ cat, setCat, go }: { cat: CategoryId; setCat: (c: CategoryId) => void; go: (v: View) => void }) {
  const [sel, setSel] = useState<string | null>(null);
  const list = useMemo(() => skills.filter((s) => s.category === cat), [cat]);
  const skill = skills.find((s) => s.id === sel) ?? null;
  const c = categories.find((x) => x.id === cat)!;

  useEffect(() => setSel(null), [cat]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => e.key === "Escape" && setSel(null);
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto pb-2 sm:flex-row sm:items-start sm:overflow-visible">
      <div className="panel pointer-events-auto w-full shrink-0 p-4 sm:w-[300px]">
        <p className="t-xs dim">system // {String(categories.indexOf(c) + 1).padStart(2, "0")}</p>
        <h2 className="mt-1 font-logo text-xl uppercase">{c.part}</h2>
        <p className="t-xs dim mt-1">{c.label}</p>

        {/* category switcher (visible on mobile where the side panel is hidden) */}
        <div className="mt-3 flex flex-wrap gap-1 min-[901px]:hidden">
          {categories.map((x) => (
            <button key={x.id} onClick={() => setCat(x.id)} className={`tag ${x.id === cat ? "bg-white text-black" : ""}`}>
              {x.part}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-1">
          {list.map((s) => (
            <button key={s.id} onClick={() => setSel(s.id === sel ? null : s.id)} className={`row t-xs ${sel === s.id ? "row--on" : ""}`}>
              <span className="flex items-center gap-2">
                <span className="dim">{s.tier}</span>
                {s.name}
              </span>
              <span className="dim">{s.level}</span>
            </button>
          ))}
        </div>
        <p className="t-xs dim mt-4">select a part to inspect ▸</p>
      </div>

      {skill && <SkillBox skill={skill} onClose={() => setSel(null)} go={go} />}
    </div>
  );
}

/* ── PROJECTS ─────────────────────────────────────────── */
type Filter = "all" | "live" | "ai" | "tooling";
const isAI = (p: Project) => p.stack.some((s) => /ai|gemini|groq/i.test(s));
const FILTERS: { id: Filter; label: string; test: (p: Project) => boolean }[] = [
  { id: "all", label: "all projects", test: () => true },
  { id: "live", label: "live", test: (p) => p.status === "live" },
  { id: "ai", label: "ai products", test: isAI },
  { id: "tooling", label: "dev tooling", test: (p) => !isAI(p) },
];

export function ProjectsView() {
  const [filter, setFilter] = useState<Filter>("all");
  const list = projects.filter(FILTERS.find((f) => f.id === filter)!.test);
  const [idx, setIdx] = useState(() => {
    const id = sessionStorage.getItem("build");
    sessionStorage.removeItem("build");
    return Math.max(0, projects.findIndex((p) => p.id === id));
  });
  const p = list[Math.min(idx, list.length - 1)];
  const step = (d: number) => setIdx((i) => (i + d + list.length) % list.length);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  });

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 overflow-y-auto">
      {/* monitor */}
      <div className="panel pointer-events-auto w-full max-w-[820px] p-2 [--cut:18px]">
        <div className="scanlines relative aspect-[16/9] overflow-hidden bg-black">
          {p.image ? (
            <img key={p.id} src={p.image} alt={p.name} className="view-in absolute inset-0 h-full w-full object-cover opacity-70" />
          ) : (
            <div className="absolute inset-0 grid place-items-center">
              <p className="font-logo text-4xl text-white/10">{p.name}</p>
            </div>
          )}
          <div className="absolute inset-0 grid place-items-center p-4">
            <div key={p.id} className="expand panel w-full max-w-[380px] bg-black/80 p-4">
              <div className="expand-content">
                <p className="t-xs flex items-center justify-between">
                  <span>🔒 {p.name}</span>
                  <span className="dim">
                    {String(list.indexOf(p) + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}
                  </span>
                </p>
                <p className="t-xs dim mt-1">{p.class}</p>
                <p className="mt-3 text-[0.78rem] leading-5 text-white/85">{p.tagline}</p>
                <ul className="mt-2 space-y-1 text-[0.7rem] leading-5 text-white/65">
                  {p.highlights.map((h) => (
                    <li key={h}>&gt; {h}</li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap gap-1">
                  {p.stack.slice(0, 6).map((s) => (
                    <span key={s} className="tag">
                      {s}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn btn--solid !py-2">
                    source
                  </a>
                  {p.live && (
                    <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn !py-2">
                      live ↗
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
          <button onClick={() => step(-1)} className="t-sm absolute left-2 top-1/2 -translate-y-1/2 border border-white/30 bg-black/60 px-2 py-3 hover:bg-white hover:text-black" aria-label="Previous project">
            ‹
          </button>
          <button onClick={() => step(1)} className="t-sm absolute right-2 top-1/2 -translate-y-1/2 border border-white/30 bg-black/60 px-2 py-3 hover:bg-white hover:text-black" aria-label="Next project">
            ›
          </button>
        </div>
      </div>

      {/* filter bar */}
      <div className="panel pointer-events-auto px-3 py-2 [--cut:8px]">
        <p className="t-xs dim mb-1.5 text-center">filter</p>
        <div className="flex flex-wrap justify-center gap-1">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => {
                setFilter(f.id);
                setIdx(0);
              }}
              className={`tag ${filter === f.id ? "bg-white text-black" : "hover:bg-white/10"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <p className="t-xs dim pointer-events-auto text-center">
        also in the workshop:{" "}
        {otherRepos.map((r, i) => (
          <span key={r.name}>
            <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-white hover:underline">
              {r.name}
            </a>
            {i < otherRepos.length - 1 ? " · " : ""}
          </span>
        ))}
      </p>
    </div>
  );
}

/* ── ABOUT ────────────────────────────────────────────── */
export function AboutView() {
  return (
    <div className="flex h-full justify-end overflow-y-auto">
      <div className="panel pointer-events-auto h-fit w-full max-w-[560px] p-5">
        <p className="t-xs dim">driver file // {profile.licenseNo}</p>
        <h2 className="mt-1 font-logo text-xl uppercase">{profile.name}</h2>
        <p className="mt-3 text-[0.8rem] leading-6 text-white/80">
          <Typed text="CSE undergrad at NSUT and Technology Intern at Credgenics. I like systems that are fast under pressure — the same reason I love cars. I benchmark APIs until they break, migrate libraries without breaking anyone, and ship AI products end to end." />
        </p>

        <div className="mt-5 flex flex-col gap-2">
          {laps.map((l, i) =>
            l.compact ? (
              <div key={l.id} className="flex items-center justify-between gap-3 border border-white/10 px-3 py-2">
                <p className="t-xs dim">
                  lap {String(i + 1).padStart(2, "0")} · {l.when} · <span className="text-white/80">{l.title}</span> · {l.org}
                </p>
                {l.metric && <p className="font-logo text-sm">{l.metric.value}</p>}
              </div>
            ) : (
            <div key={l.id} className="border border-white/15 p-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="t-xs dim">
                    lap {String(i + 1).padStart(2, "0")} · {l.when}
                  </p>
                  <p className="t-sm mt-1">{l.title}</p>
                  <p className="t-xs dim">{l.org}</p>
                </div>
                {l.metric && (
                  <div className="text-right">
                    <p className="font-logo text-lg">{l.metric.value}</p>
                    <p className="t-xs dim max-w-[120px]">{l.metric.label}</p>
                  </div>
                )}
              </div>
              {l.points.length > 0 && (
                <ul className="mt-2 space-y-1 text-[0.7rem] leading-5 text-white/65">
                  {l.points.map((pt) => (
                    <li key={pt}>&gt; {pt}</li>
                  ))}
                </ul>
              )}
            </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

/* ── CONTACT ──────────────────────────────────────────── */
const INQUIRIES = ["full-time role", "internship", "freelance build", "general"];

export function ContactView() {
  const [type, setType] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const send = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const r = await fetch("https://formspree.io/f/xojbzzll", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...form, inquiry: type }),
      });
      setStatus(r.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="flex h-full flex-col justify-center gap-4 overflow-y-auto">
      <div className="t-xs dim leading-5">
        <p>
          <Typed text="initiating communication protocol..." />
        </p>
        <p>
          <Typed text="input queries on requirements below to proceed" delay={500} />
        </p>
        <p>
          <Typed text="direct channels are available for efficient data transfer" delay={1000} />
        </p>
      </div>

      <div className="panel pointer-events-auto w-full max-w-[860px] self-center [--cut:16px]">
        <div className="grid sm:grid-cols-[52px_1fr_1.2fr]">
          <div className="t-xs dim hidden items-center justify-center border-r border-white/15 [writing-mode:vertical-rl] sm:flex">
            contact_form
          </div>
          <div className="border-b border-white/15 p-5 sm:border-b-0 sm:border-r">
            <p className="t-xs dim">contact us</p>
            <p className="t-sm mt-1">{status === "sent" ? "transmission received" : type ? `inquiry: ${type}` : "select inquiry type"}</p>
            {type && status !== "sent" && (
              <button onClick={() => setType(null)} className="t-xs dim mt-3 hover:text-white">
                ‹ back
              </button>
            )}
            <div className="t-xs mt-6 space-y-1 leading-5">
              <a href={`mailto:${profile.email}`} className="block hover:underline">
                &gt; {profile.email}
              </a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="block hover:underline">
                &gt; linkedin
              </a>
              <a href={profile.github} target="_blank" rel="noopener noreferrer" className="block hover:underline">
                &gt; github/Drxquantam
              </a>
            </div>
          </div>

          <div className="p-3">
            {status === "sent" ? (
              <div className="t-xs grid h-full min-h-40 place-items-center text-center leading-6">
                <div>
                  <p>message delivered.</p>
                  <p className="dim">expect a reply at full throttle.</p>
                </div>
              </div>
            ) : !type ? (
              <div className="grid h-full grid-cols-2 gap-px bg-white/15">
                {INQUIRIES.map((q) => (
                  <button key={q} onClick={() => setType(q)} className="t-xs min-h-24 bg-[#08080a] p-3 hover:bg-white hover:text-black">
                    {q}
                  </button>
                ))}
              </div>
            ) : (
              <form onSubmit={send} className="flex flex-col gap-2">
                <input className="field" name="name" required placeholder="name" value={form.name} onChange={onChange} />
                <input className="field" name="email" type="email" required placeholder="email" value={form.email} onChange={onChange} />
                <textarea className="field resize-none" name="message" required rows={4} placeholder="message" value={form.message} onChange={onChange} />
                {status === "error" && <p className="t-xs text-red-400">transmission failed — use email instead</p>}
                <button type="submit" disabled={status === "sending"} className="btn btn--solid justify-center disabled:opacity-50">
                  {status === "sending" ? "transmitting..." : "transmit"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
