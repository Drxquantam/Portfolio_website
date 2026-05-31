import { useEffect, useMemo, useState, type CSSProperties } from "react";

function PlayIcon() {
  return (
    <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5.14v13.72c0 .78.86 1.26 1.53.85l11.01-6.86a1 1 0 0 0 0-1.7L9.53 4.29A1 1 0 0 0 8 5.14Z" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="currentColor">
      <rect x="5" y="5" width="14" height="14" rx="2" />
    </svg>
  );
}

function CircularGauge({
  value,
  max,
  label,
  unit,
  size,
  engineStarted,
}: {
  value: number;
  max: number;
  label: string;
  unit: string;
  size: "sm" | "lg";
  engineStarted: boolean;
}) {
  const fraction = Math.min(value / max, 1);
  const needleAngle = useMemo(() => -118 + fraction * 236, [fraction]);
  const arcStyle = {
    "--rpm-angle": `${Math.max(fraction * 236, 8)}deg`,
  } as CSSProperties;

  const displayValue =
    label === "RPM"
      ? (value / 1000).toFixed(1)
      : Math.round(value).toString();

  return (
    <div
      className={`hero-dashboard hero-gauge--${size} ${engineStarted ? "hero-dashboard--started" : ""}`}
      aria-label={`${label}: ${displayValue} ${unit}`}
      style={arcStyle}
    >
      <div className="absolute inset-4 rounded-full border border-white/10" />
      <div className="absolute inset-8 rounded-full border border-orange-300/10" />
      <div className="gauge-arc" />
      <div className="gauge-ticks" />
      <div
        className="gauge-needle"
        style={{ transform: `translateX(-50%) rotate(${needleAngle}deg)` }}
      />
      <div
        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-300 ${
          size === "lg"
            ? "size-4 shadow-[0_0_22px_rgba(255,102,36,0.85)]"
            : "size-3 shadow-[0_0_14px_rgba(255,102,36,0.8)]"
        }`}
      />

      <div className="relative z-10 flex h-full flex-col items-center justify-center pt-4">
        <span
          className={`font-semibold uppercase text-white/45 ${
            size === "lg"
              ? "text-[0.62rem] tracking-[0.3em]"
              : "text-[0.52rem] tracking-[0.22em]"
          }`}
        >
          {label}
        </span>
        <span
          className={`mt-0.5 font-mono font-semibold tabular-nums text-white ${
            size === "lg" ? "text-5xl sm:text-6xl" : "text-3xl sm:text-4xl"
          }`}
        >
          {displayValue}
        </span>
        <span
          className={`font-semibold uppercase text-orange-200/70 ${
            size === "lg"
              ? "mt-1 text-[0.58rem] tracking-[0.26em]"
              : "mt-0.5 text-[0.48rem] tracking-[0.18em]"
          }`}
        >
          {unit}
        </span>
      </div>
    </div>
  );
}

function GearIndicator({
  gear,
  engineStarted,
}: {
  gear: number;
  engineStarted: boolean;
}) {
  const label = gear === 0 ? "N" : String(gear);
  const ordinal =
    gear === 1 ? "1st" : gear === 2 ? "2nd" : gear === 3 ? "3rd" : gear > 3 ? `${gear}th` : "Neutral";

  return (
    <div
      className={`hero-dashboard hero-gauge--sm ${engineStarted ? "hero-dashboard--started" : ""}`}
    >
      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-1">
        <span className="text-[0.52rem] font-semibold uppercase tracking-[0.22em] text-white/40">
          Gear
        </span>
        <span
          className="font-mono text-4xl font-bold tabular-nums transition-colors duration-300 sm:text-5xl"
          style={{
            color: gear === 0 ? "rgba(255,255,255,0.25)" : "rgb(253 186 116)",
            textShadow:
              gear > 0 ? "0 0 22px rgba(255,102,31,0.65)" : "none",
          }}
        >
          {label}
        </span>
        {/* Sequential gear dots */}
        <div className="flex gap-1.5">
          {[1, 2, 3, 4, 5].map((g) => (
            <span
              key={g}
              className={`size-1.5 rounded-full transition-all duration-200 ${
                gear >= g
                  ? "bg-orange-400 shadow-[0_0_5px_rgba(255,102,31,0.8)]"
                  : "bg-white/15"
              }`}
            />
          ))}
        </div>
        <span className="text-[0.46rem] font-semibold uppercase tracking-[0.16em] text-white/28">
          {engineStarted ? ordinal : "Off"}
        </span>
      </div>
    </div>
  );
}

export function Hero() {
  const [engineStarted, setEngineStarted] = useState(false);
  const [speed, setSpeed] = useState(0);  // 0–140 km/h displayed on 0–200 gauge
  const [rpm, setRpm] = useState(0);      // 0–6500 raw RPM displayed as 0.0–6.5
  const [gear, setGear] = useState(0);    // 0 = N, 1–5

  useEffect(() => {
    if (!engineStarted) {
      setSpeed(0);
      setRpm(0);
      setGear(0);
      return;
    }

    let frameId = 0;
    const start = performance.now();
    const duration = 1900;

    const animate = (time: number) => {
      const progress = Math.min((time - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      setSpeed(Math.round(eased * 140));
      setRpm(Math.round(eased * 6500));
      setGear(
        progress < 0.02  ? 0 :
        progress < 0.14  ? 1 :
        progress < 0.36  ? 2 :
        progress < 0.60  ? 3 :
        progress < 0.82  ? 4 : 5
      );

      if (progress < 1) frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [engineStarted]);

  return (
    <section
      id="home"
      className="relative min-h-screen overflow-hidden bg-[#050505] text-white"
    >
      <video
        className="absolute inset-0 size-full object-cover"
        src="/car-bg.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-black/62" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,91,31,0.18),transparent_34%),linear-gradient(180deg,rgba(0,0,0,0.44)_0%,rgba(0,0,0,0.18)_44%,rgba(0,0,0,0.82)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black to-transparent" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center px-5 pb-10 pt-28 text-center sm:px-8 lg:px-10">
        <div className="hero-copy">
          <h1 className="mx-auto max-w-5xl text-balance text-4xl font-semibold leading-[1.02] tracking-normal text-white sm:text-6xl lg:text-7xl">
            Built for speed. Tuned for intelligence.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-base leading-7 text-white/70 sm:text-lg">
            I build AI-powered software with performance, precision, and clean
            engineering.
          </p>
        </div>

        {/* 3-gauge dashboard cluster */}
        <div className="mt-10 hero-panel">
          <div className="hero-dashboard-cluster">
            <CircularGauge
              value={rpm}
              max={8000}
              label="RPM"
              unit="×1000"
              size="sm"
              engineStarted={engineStarted}
            />
            <CircularGauge
              value={speed}
              max={200}
              label="Speed"
              unit="KM/H"
              size="lg"
              engineStarted={engineStarted}
            />
            <GearIndicator gear={gear} engineStarted={engineStarted} />
          </div>
        </div>

        {/* Controls */}
        <div className="mt-8 flex flex-col items-center gap-4">
          {engineStarted ? (
            <button
              type="button"
              onClick={() => setEngineStarted(false)}
              className="engine-button group"
            >
              <span className="grid size-9 place-items-center rounded-full bg-red-500/80 text-white transition group-hover:scale-105">
                <StopIcon />
              </span>
              <span>Kill Engine</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setEngineStarted(true)}
              className="engine-button group"
            >
              <span className="grid size-9 place-items-center rounded-full bg-orange-400 text-black transition group-hover:scale-105">
                <PlayIcon />
              </span>
              <span>Start Engine</span>
            </button>
          )}

          <div
            className={`secondary-actions ${
              engineStarted ? "secondary-actions--visible" : ""
            }`}
          >
            <a href="#garage-builds" className="secondary-button">
              View Garage
            </a>
          </div>

          <p
            className={`welcome-message ${
              engineStarted ? "welcome-message--visible" : ""
            }`}
          >
            Welcome to the Garage
          </p>
        </div>
      </div>
    </section>
  );
}
