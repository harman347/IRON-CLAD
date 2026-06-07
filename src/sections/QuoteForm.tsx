"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";

import { site } from "@/config/site";
import { quoteSchema, serviceOptions, type QuoteInput } from "@/lib/quote-schema";
import { CheckIcon, PhoneIcon } from "@/components/Icons";
import { Sparkles } from "@/components/Sparkles";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

type Errors = Partial<Record<keyof QuoteInput, string>>;

const EMPTY: QuoteInput = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  service: "",
  message: "",
  company: "",
};

/**
 * Final CTA: a warm, sun-lit quote form. Client-side zod validation with
 * inline errors and aria-describedby, a loading state, a POST to /api/quote,
 * and a success state with a "clouds clear / checkmark" reward animation.
 * Includes a honeypot field for bots.
 */
export function QuoteForm() {
  const [values, setValues] = useState<QuoteInput>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
  const [serverError, setServerError] = useState<string>("");
  const successRef = useRef<HTMLDivElement>(null);

  const update = (key: keyof QuoteInput, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");

    const parsed = quoteSchema.safeParse(values);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof QuoteInput;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    setStatus("loading");
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json()) as {
        success: boolean;
        error?: string;
        fieldErrors?: Errors;
      };

      if (res.ok && data.success) {
        setStatus("success");
        return;
      }
      if (data.fieldErrors) setErrors(data.fieldErrors);
      setServerError(data.error || "Something went wrong. Please call us instead.");
      setStatus("error");
    } catch {
      setServerError("Network error. Please call us at " + site.contact.phone + ".");
      setStatus("error");
    }
  };

  useIsomorphicLayoutEffect(() => {
    if (status !== "success") return;
    const el = successRef.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      gsap.set(el.querySelectorAll("[data-reward]"), { autoAlpha: 1, scale: 1, y: 0 });
      return;
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.from("[data-reward='clouds']", {
        autoAlpha: 0,
        scale: 1.2,
        duration: 0.6,
        ease: "power2.out",
      })
        .from(
          "[data-reward='check']",
          { scale: 0, autoAlpha: 0, duration: 0.7, ease: "back.out(2)" },
          "-=0.2"
        )
        .from(
          "[data-reward='text'] > *",
          { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.12, ease: "power3.out" },
          "-=0.3"
        );
    }, el);
    return () => ctx.revert();
  }, [status]);

  return (
    <section id="quote" className="relative overflow-hidden bg-sun-grad py-24 sm:py-32">
      {/* sun flare + drifting embers */}
      <div className="pointer-events-none absolute -top-24 right-10 h-72 w-72 rounded-full bg-sun-100/40 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-storm-900/20 via-transparent to-sun-900/30" />
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <Sparkles color="255, 240, 200" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          {/* Copy side */}
          <div className="text-iron-950">
            <span className="inline-block rounded-full bg-iron-950/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-iron-900">
              Free • No obligation
            </span>
            <h2 className="mt-5 font-display text-display-md font-extrabold leading-tight text-iron-950">
              Get your free inspection.
            </h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-iron-900/80">
              Tell us about your roof and we&apos;ll be in touch within one
              business day. Storm damage? We&apos;ll help with the insurance
              claim, too.
            </p>
            <ul className="mt-8 space-y-3 text-iron-900">
              {site.credentials.slice(0, 4).map((c) => (
                <li key={c} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-iron-950 text-sun-300">
                    <CheckIcon className="h-4 w-4" />
                  </span>
                  <span className="text-sm font-medium">{c}</span>
                </li>
              ))}
            </ul>
            <a
              href={site.contact.phoneHref}
              className="mt-8 inline-flex items-center gap-2 text-lg font-bold text-iron-950 hover:underline"
            >
              <PhoneIcon className="h-5 w-5" />
              {site.contact.phone}
            </a>
          </div>

          {/* Form / success card */}
          <div className="relative rounded-3xl bg-iron-950 p-6 shadow-lift sm:p-8">
            {status === "success" ? (
              <div ref={successRef} className="flex flex-col items-center py-8 text-center">
                <div className="relative mb-6 h-24 w-24">
                  <span
                    data-reward="clouds"
                    className="absolute inset-0 rounded-full bg-gradient-to-br from-sun-300/30 to-sun-500/10 blur-md"
                  />
                  <span
                    data-reward="check"
                    className="absolute inset-0 flex items-center justify-center rounded-full bg-sun-400 text-iron-950 shadow-lift-warm"
                  >
                    <CheckIcon className="h-12 w-12" />
                  </span>
                </div>
                <div data-reward="text">
                  <h3 className="font-display text-2xl font-bold text-white">
                    You&apos;re covered.
                  </h3>
                  <p className="mt-3 max-w-sm text-iron-300">
                    Thanks, {values.fullName.split(" ")[0] || "friend"} — your
                    request is in. An Ironclad specialist will reach out within
                    one business day to schedule your free inspection.
                  </p>
                  <a
                    href={site.contact.phoneHref}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-sun-400 px-6 py-3 text-sm font-semibold text-iron-950 transition-colors hover:bg-sun-300"
                  >
                    <PhoneIcon className="h-4 w-4" />
                    Need us sooner? Call {site.contact.phone}
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* Honeypot — visually hidden, off-screen, not announced */}
                <div className="absolute left-[-9999px]" aria-hidden>
                  <label htmlFor="company">Company (leave blank)</label>
                  <input
                    id="company"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.company}
                    onChange={(e) => update("company", e.target.value)}
                  />
                </div>

                <Field
                  id="fullName"
                  label="Full name"
                  value={values.fullName}
                  onChange={(v) => update("fullName", v)}
                  error={errors.fullName}
                  autoComplete="name"
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    id="phone"
                    label="Phone"
                    type="tel"
                    value={values.phone}
                    onChange={(v) => update("phone", v)}
                    error={errors.phone}
                    autoComplete="tel"
                  />
                  <Field
                    id="email"
                    label="Email"
                    type="email"
                    value={values.email}
                    onChange={(v) => update("email", v)}
                    error={errors.email}
                    autoComplete="email"
                  />
                </div>
                <Field
                  id="address"
                  label="Street address"
                  value={values.address}
                  onChange={(v) => update("address", v)}
                  error={errors.address}
                  autoComplete="street-address"
                />

                <div>
                  <label
                    htmlFor="service"
                    className="mb-1.5 block text-sm font-medium text-iron-200"
                  >
                    Service needed
                  </label>
                  <select
                    id="service"
                    value={values.service}
                    onChange={(e) => update("service", e.target.value)}
                    aria-invalid={!!errors.service}
                    aria-describedby={errors.service ? "service-error" : undefined}
                    className="w-full rounded-lg border border-white/15 bg-iron-900 px-4 py-3 text-white outline-none transition-colors focus:border-sun-400 focus-visible:ring-2 focus-visible:ring-sun-400"
                  >
                    <option value="">Select a service…</option>
                    {serviceOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  {errors.service && (
                    <p id="service-error" className="mt-1.5 text-xs text-ember">
                      {errors.service}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="mb-1.5 block text-sm font-medium text-iron-200"
                  >
                    Message <span className="text-iron-500">(optional)</span>
                  </label>
                  <textarea
                    id="message"
                    rows={3}
                    value={values.message}
                    onChange={(e) => update("message", e.target.value)}
                    placeholder="Tell us what's going on with your roof…"
                    className="w-full resize-none rounded-lg border border-white/15 bg-iron-900 px-4 py-3 text-white placeholder:text-iron-500 outline-none transition-colors focus:border-sun-400 focus-visible:ring-2 focus-visible:ring-sun-400"
                  />
                </div>

                {serverError && (
                  <p role="alert" className="rounded-lg bg-ember/15 px-4 py-3 text-sm text-ember">
                    {serverError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === "loading"}
                  data-cursor="grow"
                  data-cursor-label="Free Inspection"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-sun-400 px-6 py-4 text-sm font-bold text-iron-950 transition-colors hover:bg-sun-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sun-300 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {status === "loading" ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-iron-950/30 border-t-iron-950" />
                      Sending…
                    </>
                  ) : (
                    "Get My Free Inspection"
                  )}
                </button>
                <p className="text-center text-xs text-iron-500">
                  By submitting, you agree to be contacted about your request. We
                  never sell your information.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

interface FieldProps {
  id: keyof QuoteInput;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  autoComplete?: string;
}

function Field({ id, label, value, onChange, error, type = "text", autoComplete }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-iron-200">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className="w-full rounded-lg border border-white/15 bg-iron-900 px-4 py-3 text-white placeholder:text-iron-500 outline-none transition-colors focus:border-sun-400 focus-visible:ring-2 focus-visible:ring-sun-400"
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-ember">
          {error}
        </p>
      )}
    </div>
  );
}
