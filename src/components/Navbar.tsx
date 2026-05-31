const navLinks = [
  "Driver Profile",
  "Performance Specs",
  "Garage Builds",
  "Pit Stop",
];

export function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-30 px-4 pt-4 sm:px-6 lg:px-8">
      <nav className="mx-auto grid max-w-7xl grid-cols-3 items-center rounded-full border border-white/10 bg-black/35 px-4 py-3 text-white shadow-2xl shadow-black/20 backdrop-blur-xl sm:px-6">
        {/* Left: logo */}
        <a
          href="#home"
          className="group flex items-center gap-3 text-sm font-semibold tracking-[0.22em]"
          aria-label="Dhruv Rai home"
        >
          <span className="grid size-9 place-items-center rounded-full border border-orange-400/35 bg-white/10 shadow-[0_0_28px_rgba(255,91,31,0.24)]">
            <span className="size-2.5 rounded-full bg-orange-400 shadow-[0_0_16px_rgba(255,103,48,0.9)]" />
          </span>
          <span className="hidden uppercase sm:inline">Dhruv Rai</span>
        </a>

        {/* Center: nav links */}
        <div className="hidden items-center justify-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link}
              href={`#${link.toLowerCase().replaceAll(" ", "-")}`}
              className="whitespace-nowrap text-xs font-medium uppercase tracking-[0.18em] text-white/62 transition hover:text-white"
            >
              {link}
            </a>
          ))}
        </div>

        {/* Right: empty spacer to keep links centered */}
        <div />
      </nav>
    </header>
  );
}
