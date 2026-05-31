import { useState } from "react";

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065Zm1.782 13.019H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m2 7 10 7 10-7" />
    </svg>
  );
}

function ResumeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6M12 18v-6M9 15h6" />
    </svg>
  );
}

const contactLinks = [
  {
    label: "GitHub",
    value: "Drxquantam",
    href: "https://github.com/Drxquantam",
    icon: <GithubIcon />,
    download: false,
  },
  {
    label: "LinkedIn",
    value: "Dhruv Rai",
    href: "https://www.linkedin.com/in/dhruv-rai-2b4a8b281/",
    icon: <LinkedInIcon />,
    download: false,
  },
  {
    label: "Email",
    value: "quantum2719@gmail.com",
    href: "mailto:quantum2719@gmail.com",
    icon: <MailIcon />,
    download: false,
  },
  {
    label: "Resume",
    value: "Download PDF",
    href: "/resume.pdf", // ← drop your resume.pdf into the public/ folder
    icon: <ResumeIcon />,
    download: true,
  },
];

export function PitStop() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">("idle");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("https://formspree.io/f/YOUR_FORM_ID", { // ← replace with your Formspree ID
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setStatus("sent");
        setForm({ name: "", email: "", message: "" });
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <section
      id="pit-stop"
      className="relative bg-[#050505] px-5 py-28 sm:px-8 lg:px-10"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(255,82,24,0.07),transparent_65%)]" />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-14 text-center">
          {/* Availability badge */}
          <div className="mb-6 flex justify-center">
            <span className="pit-availability-badge">
              <span className="pit-availability-dot" />
              Available for Work
            </span>
          </div>
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-orange-400/70">
            Contact
          </span>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Pull into the Pit
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/45">
            Got a project? A collab? Or just want to talk cars and code?
          </p>
        </div>

        {/* Two-column layout */}
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          {/* Form */}
          <div className="pit-panel">
            {status === "sent" ? (
              <div className="flex h-full min-h-64 flex-col items-center justify-center gap-4 text-center">
                <span className="text-4xl">🏁</span>
                <p className="text-lg font-semibold text-white">Message received.</p>
                <p className="text-sm text-white/50">I'll get back to you at full throttle.</p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="pit-reset-btn"
                >
                  Send Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="pit-field">
                    <label htmlFor="name" className="pit-label">Name</label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      placeholder="Your name"
                      value={form.name}
                      onChange={handleChange}
                      className="pit-input"
                    />
                  </div>
                  <div className="pit-field">
                    <label htmlFor="email" className="pit-label">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      placeholder="your@email.com"
                      value={form.email}
                      onChange={handleChange}
                      className="pit-input"
                    />
                  </div>
                </div>

                <div className="pit-field">
                  <label htmlFor="message" className="pit-label">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    placeholder="What are you building?"
                    value={form.message}
                    onChange={handleChange}
                    className="pit-input pit-textarea"
                  />
                </div>

                {status === "error" && (
                  <p className="text-xs font-semibold text-red-400/80">
                    Something went wrong. Try emailing directly.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="pit-submit-btn"
                >
                  {status === "loading" ? "Sending…" : "Send It"}
                </button>
              </form>
            )}
          </div>

          {/* Right: contact links */}
          <div className="flex flex-col gap-3">
            {contactLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                download={link.download || undefined}
                className="pit-contact-card"
              >
                <span className="pit-contact-icon">{link.icon}</span>
                <div className="min-w-0">
                  <p className="text-[0.6rem] font-bold uppercase tracking-[0.22em] text-white/38">
                    {link.label}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-white/82">
                    {link.value}
                  </p>
                </div>
                <svg
                  className="ml-auto size-3.5 shrink-0 text-white/25"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M7 17 17 7M7 7h10v10" />
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
