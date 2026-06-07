"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { site } from "@/config/site";
import { cn } from "@/lib/utils";
import { PhoneIcon } from "@/components/Icons";
import { SoundToggle } from "@/components/SoundToggle";

/**
 * Sticky site header: logo, anchor nav, sound toggle, click-to-call, and the
 * primary "Free Inspection" CTA. Solidifies its background after a small scroll.
 */
export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled
          ? "bg-storm-950/85 backdrop-blur-md border-b border-white/10 py-3"
          : "bg-transparent py-5"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="group flex items-center gap-2.5" aria-label={`${site.name} home`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-sun-400 text-iron-950 shadow-lift-warm transition-transform duration-300 group-hover:rotate-[-6deg]">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 11.5 12 4l9 7.5" />
              <path d="M5 10.5V20h14v-9.5" />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-semibold text-white">Ironclad</span>
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-iron-400">Roofing Co.</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {site.nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group relative text-sm font-medium text-iron-200 transition-colors hover:text-white"
            >
              {item.label}
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-sun-400 transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <SoundToggle className="hidden sm:flex" />
          <a href={site.contact.phoneHref} className="hidden items-center gap-2 text-sm font-semibold text-white transition-colors hover:text-sun-300 sm:flex">
            <PhoneIcon className="h-4 w-4 text-sun-300" />
            {site.contact.phone}
          </a>
          <a
            href="/#quote"
            data-cursor="grow"
            data-cursor-label="Free Inspection"
            className="hidden rounded-full bg-sun-400 px-5 py-2.5 text-sm font-semibold text-iron-950 transition-colors hover:bg-sun-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sun-300 sm:inline-block"
          >
            Free Inspection
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-white lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          "overflow-hidden border-t border-white/10 bg-storm-950/95 backdrop-blur-md transition-all duration-300 lg:hidden",
          open ? "max-h-96 py-4" : "max-h-0"
        )}
      >
        <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-5" aria-label="Mobile">
          {site.nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-3 text-base font-medium text-iron-200 hover:bg-white/5 hover:text-white"
            >
              {item.label}
            </a>
          ))}
          <div className="flex items-center justify-between px-3 py-3">
            <a href={site.contact.phoneHref} className="flex items-center gap-2 text-base font-semibold text-sun-300">
              <PhoneIcon className="h-4 w-4" />
              {site.contact.phone}
            </a>
            <SoundToggle />
          </div>
          <a href="/#quote" onClick={() => setOpen(false)} className="mt-1 rounded-full bg-sun-400 px-5 py-3 text-center text-base font-semibold text-iron-950">
            Get a Free Inspection
          </a>
        </nav>
      </div>
    </header>
  );
}
