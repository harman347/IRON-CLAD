import type { Metadata } from "next";
import Link from "next/link";

import { site } from "@/config/site";
import { Reveal } from "@/components/Reveal";
import { WhyUs } from "@/sections/WhyUs";
import { Reviews } from "@/sections/Reviews";
import { QuoteForm } from "@/sections/QuoteForm";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Ironclad Roofing is a locally owned, GAF Master Elite® certified roofing company serving Dallas–Fort Worth for 18 years. Licensed, insured, and warranty-backed.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-storm-grad px-5 pb-16 pt-36 sm:px-8 sm:pt-40">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-iron-950 to-transparent" />
        <div className="relative mx-auto max-w-4xl">
          <Reveal>
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-sun-300">
              Our story
            </span>
            <h1 className="mt-4 font-display text-display-lg font-extrabold text-white">
              Protecting DFW homes for 18 years.
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-iron-200">
              Ironclad Roofing started with a simple belief: a roof is a promise.
              When a North Texas storm rolls through, homeowners shouldn&apos;t
              have to wonder whether the people who built their roof actually
              stand behind it. We built our company to be the ones who do.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-iron-200">
              Today we&apos;re proud to be among the top 2% of roofers in the
              country as a GAF Master Elite® contractor — but what we&apos;re
              proudest of is the {site.rating.count}+ families who trust us, and
              the 25-year workmanship warranty we put behind every single roof.
            </p>
          </Reveal>

          <Reveal stagger className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {site.stats.map((s) => (
              <div
                key={s.label}
                data-reveal-item
                className="rounded-2xl border border-white/10 bg-iron-900/60 p-5 text-center backdrop-blur"
                style={{ opacity: 0 }}
              >
                <div className="font-display text-3xl font-bold text-sun-300">
                  {s.value}
                  {s.suffix}
                </div>
                <div className="mt-1 text-xs uppercase tracking-wide text-iron-400">
                  {s.label}
                </div>
              </div>
            ))}
          </Reveal>

          <Reveal className="mt-10">
            <Link
              href="/#quote"
              className="inline-block rounded-full bg-sun-400 px-7 py-3.5 text-sm font-semibold text-iron-950 transition-colors hover:bg-sun-300"
            >
              Work With Ironclad
            </Link>
          </Reveal>
        </div>
      </section>

      <WhyUs />
      <Reviews />
      <QuoteForm />
    </>
  );
}
