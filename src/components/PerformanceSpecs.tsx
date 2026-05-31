import { useEffect, useRef, useState } from "react";

const specs = [
  {
    category: "ENGINE",
    label: "Core Languages",
    items: ["TypeScript", "JavaScript", "Python", "C++", "SQL"],
    power: 90,
  },
  {
    category: "DRIVETRAIN",
    label: "Frontend",
    items: ["React", "Next.js", "Tailwind CSS", "Vite"],
    power: 85,
  },
  {
    category: "FUEL SYSTEM",
    label: "AI & Integrations",
    items: ["Claude API", "OpenAI", "Chrome Extension API"],
    power: 82,
  },
  {
    category: "CHASSIS",
    label: "Backend & Database",
    items: ["Node.js", "FastAPI", "PostgreSQL", "MongoDB"],
    power: 75,
  },
  {
    category: "AERO KIT",
    label: "Tools & Cloud",
    items: ["Git", "GitHub", "Docker", "Vercel"],
    power: 88,
  },
];

export function PerformanceSpecs() {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="performance-specs"
      className="relative bg-[#050505] px-5 py-28 sm:px-8 lg:px-10"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(255,82,24,0.06),transparent_60%)]" />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-16 text-center">
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-orange-400/70">
            Under the Hood
          </span>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Performance Specs
          </h2>
          <p className="mt-4 text-sm font-medium uppercase tracking-[0.22em] text-white/35">
            The numbers don't lie
          </p>
        </div>

        {/* Spec rows */}
        <div ref={ref} className="flex flex-col divide-y divide-white/[0.06]">
          {specs.map((spec, i) => (
            <div key={spec.category} className="spec-row">
              {/* Left: category + power % */}
              <div className="spec-meta">
                <span className="spec-category-label">{spec.category}</span>
                <span
                  className="spec-power-pct"
                  style={{
                    opacity: visible ? 1 : 0,
                    transition: `opacity 400ms ease ${i * 110 + 600}ms`,
                  }}
                >
                  {spec.power}
                </span>
              </div>

              {/* Right: label + chips + bar */}
              <div className="spec-content">
                <p className="spec-content-label">{spec.label}</p>
                <div className="spec-chips">
                  {spec.items.map((item) => (
                    <span key={item} className="spec-chip">
                      {item}
                    </span>
                  ))}
                </div>
                <div className="spec-bar-track">
                  <div
                    className="spec-bar-fill"
                    style={{
                      width: visible ? `${spec.power}%` : "0%",
                      transition: `width 900ms cubic-bezier(0.25, 1, 0.5, 1) ${i * 110}ms`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
