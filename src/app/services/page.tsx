import type { Metadata } from "next";
import Link from "next/link";

import { site } from "@/config/site";
import { ServiceIcon, PhoneIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import { Services } from "@/sections/Services";
import { Process } from "@/sections/Process";
import { QuoteForm } from "@/sections/QuoteForm";

export const metadata: Metadata = {
  title: "Roofing Services",
  description:
    "Roof replacement, storm & hail damage repair, inspections, gutters, commercial roofing, and 24/7 emergency repair across Dallas–Fort Worth.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-storm-grad px-5 pb-16 pt-36 sm:px-8 sm:pt-40">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-iron-950 to-transparent" />
        <div className="relative mx-auto max-w-7xl">
          <Reveal>
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-sun-300">
              Our services
            </span>
            <h1 className="mt-4 max-w-3xl font-display text-display-lg font-extrabold text-white">
              Every roofing need, one trusted crew.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-iron-200">
              Whatever Texas weather throws at your home or business, Ironclad
              has a certified, warrantied solution. Explore what we do.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/#quote"
                className="rounded-full bg-sun-400 px-7 py-3.5 text-sm font-semibold text-iron-950 transition-colors hover:bg-sun-300"
              >
                Get a Free Inspection
              </Link>
              <a
                href={site.contact.phoneHref}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                <PhoneIcon className="h-4 w-4" />
                {site.contact.phone}
              </a>
            </div>
          </Reveal>

          <Reveal stagger className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {site.services.map((s) => (
              <div
                key={s.slug}
                data-reveal-item
                className="rounded-2xl border border-white/10 bg-iron-900/60 p-6 backdrop-blur"
                style={{ opacity: 0 }}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-storm-800 text-sun-300">
                  <ServiceIcon name={s.icon} className="h-6 w-6" />
                </span>
                <h2 className="mt-5 font-display text-xl font-semibold text-white">
                  {s.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-iron-300">
                  {s.blurb}
                </p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <Services />
      <Process />
      <QuoteForm />
    </>
  );
}
