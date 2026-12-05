import { useEffect, useRef, useState, type ReactNode } from "react";
import { categories, profile, type CategoryId } from "./data";
import type { CarStatus, GarageScene, View } from "./scene/GarageScene";
import { useClock, useIsMobile } from "./components/ui";
import { AboutView, ContactView, HomeView, ProjectsView, SkillsView } from "./components/views";

const VIEWS: View[] = ["home", "skills", "projects", "about", "contact"];
const ZONES: Record<View, string> = {
  home: "01 // garage floor",
  skills: "02 // engineering bay",
  projects: "03 // screen wall",
  about: "04 // driver's corner",
  contact: "05 // pit wall comms",
};

function Info({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-t border-white/10 py-2.5">
      <span className="text-[11px] uppercase tracking-[0.14em] text-white/45">{k}</span>
      <span className="text-right text-[13px] text-white/90">{children}</span>
    </div>
  );
}

function Key({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 py-1.5">
      <span className="border border-white/25 px-1.5 py-0.5 text-[10px] uppercase tracking-[0.12em] text-white/80">{k}</span>
      <span className="text-[12px] text-white/70">{children}</span>
    </div>
  );
}
const readHash = (): View => {
  const h = window.location.hash.slice(1) as View;
  return VIEWS.includes(h) ? h : "home";
};

/** Low garage hum — only starts when the visitor turns sound on. */
function useAmbience(on: boolean) {
  const ctxRef = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);
  useEffect(() => {
    if (on && !ctxRef.current) {
      const ctx = new AudioContext();
      const gain = ctx.createGain();
      gain.gain.value = 0;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 220;
      for (const f of [55, 82.5, 110.3]) {
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = f;
        o.connect(lp);
        o.start();
      }
      lp.connect(gain).connect(ctx.destination);
      ctxRef.current = { ctx, gain };
    }
    const a = ctxRef.current;
    if (a) {
      if (on) a.ctx.resume();
      a.gain.gain.setTargetAtTime(on ? 0.035 : 0, a.ctx.currentTime, 0.4);
    }
  }, [on]);
  useEffect(() => () => void ctxRef.current?.ctx.close(), []);
}

function Wave({ on }: { on: boolean }) {
  return (
    <span className="flex h-4 items-center gap-[2px]">
      {[0.5, 0.9, 0.6, 1, 0.7, 0.4, 0.8, 0.55].map((h, i) => (
        <span
          key={i}
          className="w-[2px] origin-center bg-white"
          style={{
            height: `${h * 100}%`,
            animation: on ? `wave ${0.6 + (i % 3) * 0.2}s ${i * 0.07}s ease-in-out infinite` : undefined,
            transform: on ? undefined : "scaleY(0.2)",
          }}
        />
      ))}
    </span>
  );
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<GarageScene | null>(null);
  const [view, setView] = useState<View>(readHash);
  const [car, setCar] = useState<CarStatus>({ state: "loading", progress: 0 });
  const [sound, setSound] = useState(false);
  const [cat, setCat] = useState<CategoryId>("engine");
  const time = useClock();
  const mobile = useIsMobile();
  useAmbience(sound);

  useEffect(() => {
    let dead = false;
    import("./scene/GarageScene")
      .then(({ GarageScene }) => {
        if (dead || !canvasRef.current) return;
        sessionStorage.removeItem("garage-retry");
        try {
          const s = new GarageScene(canvasRef.current, setCar, setView);
          s.setView(readHash());
          s.start();
          sceneRef.current = s;
        } catch (e) {
          console.error("[garage] 3D failed to start", e);
          const msg = (e as Error)?.message ?? String(e);
          setCar({
            state: "error",
            message: /webgl/i.test(msg)
              ? "your browser could not start WebGL (3D). turn on hardware acceleration in browser settings, then refresh."
              : `3D failed to start: ${msg}`,
          });
        }
      })
      .catch((e) => {
        // a stale dev-server bundle: one automatic refresh fixes it
        if (!sessionStorage.getItem("garage-retry")) {
          sessionStorage.setItem("garage-retry", "1");
          location.reload();
          return;
        }
        console.error("[garage] 3D module failed to load", e);
        setCar({ state: "error", message: "3D engine failed to download. hard-refresh the page (ctrl+shift+r)." });
      });
    const onHash = () => setView(readHash());
    window.addEventListener("hashchange", onHash);
    return () => {
      dead = true;
      window.removeEventListener("hashchange", onHash);
      sceneRef.current?.dispose();
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setView(view);
    if (window.location.hash.slice(1) !== view) history.replaceState(null, "", `#${view}`);
  }, [view]);

  const go = (v: View) => setView(v);
  const openCategory = (c: CategoryId) => {
    setCat(c);
    setView("skills");
  };

  return (
    <div className="relative h-full w-full overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing" />
      {/* darken the scene behind content-heavy pages */}
      <div
        className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-700"
        style={{ opacity: view === "projects" || view === "contact" ? 0.55 : view === "about" ? 0.3 : 0 }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.7)_100%)]" />

      {/* ── HUD FRAME ─────────────────────────────── */}
      <div className="pointer-events-none absolute inset-0 flex flex-col p-3 sm:p-4">
        {/* top bar */}
        <header className="pointer-events-auto flex items-start justify-between gap-3">
          <button onClick={() => go("home")} className="panel px-4 py-2.5 [--cut:10px]" aria-label="Home">
            <span className="font-logo text-sm tracking-[0.12em] sm:text-base">DHRUV&nbsp;RAI</span>
          </button>

          <div className="flex flex-col items-center gap-2 pt-1">
            <nav className="flex flex-wrap justify-center gap-1 text-[12px] uppercase tracking-[0.14em] sm:gap-2">
              {VIEWS.map((v) => (
                <button key={v} onClick={() => go(v)} className={`nav-item ${view === v ? "nav-item--on" : ""}`}>
                  {v}
                </button>
              ))}
            </nav>
            <p key={view} className="view-in text-[11px] uppercase tracking-[0.2em] text-white/50">
              zone {ZONES[view]}
            </p>
          </div>

          <div className="hidden items-start gap-3 sm:flex">
            <button onClick={() => setSound((s) => !s)} className="panel flex items-center gap-3 px-3 py-2 [--cut:8px]" aria-pressed={sound}>
              <span className="t-xs dim leading-tight">
                snd
                <br />
                {sound ? "on" : "off"}
              </span>
              <Wave on={sound} />
            </button>
            <div className="flex flex-col gap-1.5 pt-1">
              {[true, false].map((on, i) => (
                <span key={i} className="grid size-3.5 place-items-center rounded-full border border-white/50">
                  {(i === 0) === sound && <span className="size-1.5 rounded-full bg-white" />}
                </span>
              ))}
            </div>
          </div>
        </header>

        {/* middle */}
        <div className="relative mt-3 flex min-h-0 flex-1 gap-3">
          {!mobile && (
            <aside className="pointer-events-auto flex w-[250px] shrink-0 gap-2">
              <div className="ruler ruler--major h-full" />
              <div className="flex flex-1 flex-col gap-3">
                <div className="panel p-3">
                  <p className="mb-2 flex justify-between text-[11px] uppercase tracking-[0.14em] text-white/45">
                    <span>systems</span>
                    <span>{categories.length}</span>
                  </p>
                  <div className="flex flex-col gap-1">
                    {categories.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => openCategory(c.id)}
                        className={`row !py-2 text-[11px] uppercase tracking-[0.12em] ${view === "skills" && cat === c.id ? "row--on" : ""}`}
                      >
                        <span>{c.part}</span>
                        <span className="dim">{c.label.split(" ")[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="panel mt-auto p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-[0.14em] text-white/45">vehicle</span>
                    <span className="text-[12px] uppercase tracking-[0.1em]">
                      {car.state === "ready" && "● online"}
                      {car.state === "loading" && `◌ ${car.progress}%`}
                      {car.state === "missing" && "○ no asset"}
                      {car.state === "error" && "! 3d error"}
                    </span>
                  </div>
                  <p className="mb-2 mt-3 text-[11px] uppercase tracking-[0.14em] text-white/45">controls</p>
                  <Key k="drag">look around</Key>
                  <Key k="scroll">zoom</Key>
                  <Key k="right-drag">move</Key>
                  <Key k="click">travel to station</Key>
                </div>
              </div>
            </aside>
          )}

          <main className="pointer-events-none relative min-w-0 flex-1">
            <div key={view} className="view-in absolute inset-0">
              {view === "home" && <HomeView car={car} go={go} />}
              {view === "skills" && <SkillsView cat={cat} setCat={setCat} go={go} />}
              {view === "projects" && <ProjectsView />}
              {view === "about" && <AboutView />}
              {view === "contact" && <ContactView />}
            </div>
          </main>

          {!mobile && (
            <aside className="pointer-events-auto flex w-[270px] shrink-0 gap-2">
              <div className="flex flex-1 flex-col gap-3">
                <div className="panel p-4">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-white/45">driver // 01</p>
                  <p className="mt-2 font-logo text-xl">{profile.name.toUpperCase()}</p>
                  <p className="mb-3 mt-1 text-[13px] text-white/70">{profile.role}</p>
                  <Info k="base">New Delhi, IN</Info>
                  <Info k="local time">{time} IST</Info>
                  <Info k="team">{profile.team} · intern</Info>
                  <Info k="academy">NSUT · B.Tech CSE</Info>
                  <Info k="cgpa">8.05</Info>
                </div>
                <div className="panel mt-auto p-4">
                  <p className="flex items-center gap-2 text-[13px]">
                    <span className="size-2 rounded-full bg-[#4ade80] shadow-[0_0_8px_#4ade80]" />
                    Open to roles &amp; internships
                  </p>
                  <button onClick={() => go("contact")} className="btn btn--solid mt-3 w-full justify-center !text-[12px]">
                    open channel
                  </button>
                </div>
              </div>
              <div className="ruler h-full" />
            </aside>
          )}
        </div>

        {/* bottom bar */}
        <footer className="pointer-events-auto mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              ["email", `mailto:${profile.email}`],
              ["linkedin", profile.linkedin],
              ["github", profile.github],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                target={label === "email" ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="panel px-4 py-2 text-[12px] uppercase tracking-[0.16em] transition hover:bg-white hover:text-black [--cut:8px]"
              >
                {label} ↗
              </a>
            ))}
          </div>
          <a
            href={profile.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white px-5 py-2.5 text-[12px] font-bold uppercase tracking-[0.18em] text-black transition hover:bg-white/80"
          >
            resume ↓
          </a>
        </footer>
      </div>
    </div>
  );
}
