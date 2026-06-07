"use client";

import { site } from "@/config/site";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { CheckIcon } from "@/components/Icons";

const credentials = [
  {
    title: "GAF Master Elite® Certified",
    body: "The top 2% of roofers in North America — a certification GAF reserves for proven, factory-trained contractors.",
  },
  {
    title: "Licensed & Insured",
    body: `Fully licensed (${site.license.short}) and insured, so you're protected from the first nail to the final cleanup.`,
  },
  {
    title: "25-Year Workmanship Warranty",
    body: "We stand behind our labor for a quarter century — not just the shingles, but the craft that installs them.",
  },
  {
    title: "$0-Down Financing",
    body: "Flexible plans let you protect your home now and pay over time, with no money down to get started.",
  },
  {
    title: "A+ BBB Accredited",
    body: "A spotless reputation built on honest estimates, clean job sites, and roofs that outlast the warranty.",
  },
  {
    title: "Free Storm Inspections",
    body: "We climb up, document hail and wind damage with photos, and help you navigate the insurance claim — free.",
  },
];

/**
 * Credentials wall with confident, weighted fade-ins. The trust message of
 * the whole brand: protection you can verify.
 */
export function WhyUs() {
  return (
    <section
      id="why-us"
      className="relative overflow-hidden bg-iron-950 py-24 sm:py-32"
    >
      {/* warm ambient glow as we move down the lighting arc */}
      <div className="pointer-events-none absolute -right-40 top-0 h-96 w-96 rounded-full bg-sun-500/10 blur-3xl" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:items-start">
          <SectionHeading
            eyebrow="Why Ironclad"
            title="Built on trust. Backed in writing."
            description="Anyone can promise a good roof. We put it in writing, get it certified, and stand behind it for decades. That's the Ironclad difference."
          />

          <Reveal stagger className="grid gap-4 sm:grid-cols-2">
            {credentials.map((c) => (
              <div
                key={c.title}
                data-reveal-item
                className="rounded-2xl border border-white/10 bg-iron-900 p-6 transition-colors hover:border-sun-400/30"
                style={{ opacity: 0 }}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sun-400/15 text-sun-300">
                  <CheckIcon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-white">
                  {c.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-iron-300">
                  {c.body}
                </p>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
