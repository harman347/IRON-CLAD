import type { Metadata } from "next";

import { site } from "@/config/site";
import { Reveal } from "@/components/Reveal";
import { PhoneIcon } from "@/components/Icons";
import { QuoteForm } from "@/sections/QuoteForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Ironclad Roofing in Dallas–Fort Worth. Call, email, or request your free storm-damage inspection. 24/7 emergency roof repair available.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-storm-grad px-5 pb-16 pt-36 sm:px-8 sm:pt-40">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-iron-950 to-transparent" />
        <div className="relative mx-auto max-w-5xl">
          <Reveal>
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-sun-300">
              Get in touch
            </span>
            <h1 className="mt-4 font-display text-display-lg font-extrabold text-white">
              Let&apos;s protect your home.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-iron-200">
              Reach out any time. For active leaks or storm emergencies, call our
              24/7 line and we&apos;ll move fast.
            </p>
          </Reveal>

          <Reveal stagger className="mt-12 grid gap-4 sm:grid-cols-3">
            <ContactCard label="Call us" value={site.contact.phone} href={site.contact.phoneHref} highlight />
            <ContactCard label="Email us" value={site.contact.email} href={site.contact.emailHref} />
            <ContactCard
              label="Hours"
              value={`${site.hours.display} · ${site.hours.emergency}`}
            />
            <ContactCard
              label="Office"
              value={`${site.location.streetAddress}, ${site.location.addressLocality}, ${site.location.region} ${site.location.postalCode}`}
            />
            <ContactCard label="License" value={site.license.number} />
            <ContactCard label="Service area" value={site.serviceArea.cities.join(" · ")} />
          </Reveal>
        </div>
      </section>

      <QuoteForm />
    </>
  );
}

function ContactCard({
  label,
  value,
  href,
  highlight,
}: {
  label: string;
  value: string;
  href?: string;
  highlight?: boolean;
}) {
  const inner = (
    <div
      data-reveal-item
      className={
        "h-full rounded-2xl border p-6 backdrop-blur transition-colors " +
        (highlight
          ? "border-sun-400/40 bg-sun-400/10"
          : "border-white/10 bg-iron-900/60 hover:border-sun-400/30")
      }
      style={{ opacity: 0 }}
    >
      <span className="text-xs font-semibold uppercase tracking-wide text-sun-300">
        {label}
      </span>
      <p className="mt-2 flex items-center gap-2 text-sm font-medium text-white">
        {highlight && <PhoneIcon className="h-4 w-4 text-sun-300" />}
        {value}
      </p>
    </div>
  );

  if (href) {
    return (
      <a href={href} className="block">
        {inner}
      </a>
    );
  }
  return inner;
}
