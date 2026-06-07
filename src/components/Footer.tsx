import Link from "next/link";

import { site } from "@/config/site";
import { PhoneIcon } from "@/components/Icons";
import { Aurora } from "@/components/Aurora";

/**
 * Cinematic footer: a warm aurora glow, a giant ghost wordmark for depth, an
 * animated 24/7 emergency callout, full NAP, license, quick links, socials,
 * and the copyright line.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-storm-950 text-iron-300">
      <Aurora tone="warm" className="opacity-25" />

      {/* Emergency callout */}
      <div className="relative border-b border-white/10 bg-ember/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-5 text-center sm:flex-row sm:text-left sm:px-8">
          <p className="flex items-center gap-2 text-sm font-semibold text-white">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ember opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-ember" />
            </span>
            24/7 Emergency Roof Repair —{" "}
            <span className="text-sun-300">we answer when the storm hits.</span>
          </p>
          <a
            href={site.contact.phoneHref}
            className="inline-flex items-center gap-2 rounded-full bg-sun-400 px-5 py-2.5 text-sm font-semibold text-iron-950 transition-all duration-300 hover:-translate-y-0.5 hover:bg-sun-300 hover:shadow-lift-warm"
          >
            <PhoneIcon className="h-4 w-4" />
            Call {site.contact.phone}
          </a>
        </div>
      </div>

      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-sun-400 text-iron-950">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 11.5 12 4l9 7.5" />
                <path d="M5 10.5V20h14v-9.5" />
              </svg>
            </span>
            <span className="font-display text-lg font-semibold text-white">{site.name}</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-iron-400">
            {site.tagline} Dallas–Fort Worth&apos;s trusted roof replacement and
            storm-damage experts.
          </p>
          <p className="mt-4 text-xs text-iron-500">
            {site.license.number}
            <br />
            {site.license.statement}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Services</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {site.services.map((s) => (
              <li key={s.slug}>
                <Link href="/services" className="inline-block text-iron-400 transition-all duration-200 hover:translate-x-1 hover:text-sun-300">
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Company</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              { href: "/about", label: "About Us" },
              { href: "/services", label: "All Services" },
              { href: "/contact", label: "Contact" },
              { href: "/#reviews", label: "Reviews" },
              { href: "/#service-area", label: "Service Area" },
            ].map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="inline-block text-iron-400 transition-all duration-200 hover:translate-x-1 hover:text-sun-300">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Get in Touch</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <a href={site.contact.phoneHref} className="font-semibold text-white hover:text-sun-300">
                {site.contact.phone}
              </a>
            </li>
            <li>
              <a href={site.contact.emailHref} className="text-iron-400 hover:text-sun-300">
                {site.contact.email}
              </a>
            </li>
            <li className="pt-2 text-iron-400">{site.location.streetAddress}</li>
            <li className="text-iron-400">
              {site.location.addressLocality}, {site.location.region} {site.location.postalCode}
            </li>
            <li className="pt-2 text-iron-400">
              {site.hours.display}
              <br />
              <span className="text-sun-300">{site.hours.emergency}</span>
            </li>
          </ul>
          <div className="mt-5 flex gap-3">
            {site.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-xs font-semibold text-iron-300 transition-all duration-300 hover:-translate-y-0.5 hover:border-sun-300 hover:bg-sun-400/10 hover:text-sun-300"
              >
                {s.label[0]}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Giant ghost wordmark for depth */}
      <div aria-hidden className="pointer-events-none relative -mb-4 select-none overflow-hidden px-5">
        <div className="mx-auto max-w-7xl">
          <span className="block bg-gradient-to-b from-white/[0.06] to-transparent bg-clip-text font-display text-[20vw] font-extrabold leading-[0.8] text-transparent">
            IRONCLAD
          </span>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-6 text-xs text-iron-500 sm:flex-row sm:px-8">
          <p>© {year} {site.name}. All rights reserved.</p>
          <p>{site.credentials[0]} • {site.license.short}</p>
        </div>
      </div>
    </footer>
  );
}
