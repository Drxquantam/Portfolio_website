import { useEffect, useState, type ReactNode } from "react";

/** Types text out like a terminal. */
export function useTyped(text: string, speed = 14, delay = 0) {
  const [out, setOut] = useState("");
  useEffect(() => {
    setOut("");
    let i = 0;
    let id = 0;
    const start = window.setTimeout(() => {
      id = window.setInterval(() => {
        i += 2;
        setOut(text.slice(0, i));
        if (i >= text.length) clearInterval(id);
      }, speed);
    }, delay);
    return () => {
      clearTimeout(start);
      clearInterval(id);
    };
  }, [text, speed, delay]);
  return out;
}

export function Typed({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
  const out = useTyped(text, 14, delay);
  return <span className={`${className} ${out.length < text.length ? "caret" : ""}`}>{out}</span>;
}

export function Seg({ value, n = 10 }: { value: number; n?: number }) {
  const on = Math.round((value / 100) * n);
  return (
    <div className="seg">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} className={i < on ? "on" : ""} />
      ))}
    </div>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <p className="t-xs dim mb-2">{children}</p>;
}

export function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now.toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour12: false });
}

export function useIsMobile() {
  const q = "(max-width: 900px)";
  const [m, setM] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return m;
}
