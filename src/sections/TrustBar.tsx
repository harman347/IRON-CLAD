import { site } from "@/config/site";

/**
 * Seamless trust marquee of credentials/badges between the hero and the storm
 * sequence — reinforces legitimacy with constant, subtle motion.
 */
const badges = [
  "GAF Master Elite®",
  "Licensed & Insured",
  "25-Year Workmanship Warranty",
  "A+ BBB Accredited",
  "$0-Down Financing",
  "4.9★ · 600+ Reviews",
  "Free Storm Inspections",
  "24/7 Emergency Repair",
];

export function TrustBar() {
  const loop = [...badges, ...badges];
  return (
    <section
      aria-label="Credentials"
      className="relative z-10 border-y border-white/10 bg-storm-950/80 py-5 backdrop-blur"
    >
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-storm-950 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-storm-950 to-transparent" />
        <div className="marquee-track flex w-max items-center gap-10 whitespace-nowrap">
          {loop.map((b, i) => (
            <span key={i} className="flex items-center gap-10 text-sm font-semibold uppercase tracking-wider text-iron-300">
              <svg viewBox="0 0 24 24" className="h-4 w-4 flex-none text-sun-400" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2 4 5v6c0 5 3.4 8.5 8 11 4.6-2.5 8-6 8-11V5z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              {b}
            </span>
          ))}
        </div>
      </div>
      <span className="sr-only">{site.credentials.join(", ")}</span>
    </section>
  );
}
