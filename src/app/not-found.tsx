import Link from "next/link";

import { site } from "@/config/site";
import { PhoneIcon } from "@/components/Icons";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[80svh] items-center justify-center overflow-hidden bg-storm-grad px-5 pt-24">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-storm-950 to-transparent" />
      <div className="relative text-center">
        <p className="font-display text-display-lg font-extrabold text-white">404</p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-white">
          This page blew away in the storm.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-iron-300">
          The page you&apos;re looking for can&apos;t be found — but your roof
          doesn&apos;t have to wait. Head home or give us a call.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/"
            className="rounded-full bg-sun-400 px-7 py-3.5 text-sm font-semibold text-iron-950 transition-colors hover:bg-sun-300"
          >
            Back to Home
          </Link>
          <a
            href={site.contact.phoneHref}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            <PhoneIcon className="h-4 w-4" />
            Call {site.contact.phone}
          </a>
        </div>
      </div>
    </section>
  );
}
