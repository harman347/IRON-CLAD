import { NextResponse } from "next/server";

import { quoteSchema } from "@/lib/quote-schema";
import { site } from "@/config/site";

/** Very small in-memory rate limiter (per server instance). 5 req / 10 min / IP. */
const RATE_LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000;
const hits = new Map<string, { count: number; first: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.first > WINDOW_MS) {
    hits.set(ip, { count: 1, first: now });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

function getIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

/**
 * Optional email delivery via Resend. Silently skipped when RESEND_API_KEY is
 * unset — the route still succeeds and the lead is logged server-side.
 */
async function maybeSendEmail(lead: Record<string, unknown>): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  const to = process.env.LEAD_NOTIFICATION_EMAIL || site.contact.email;
  const from =
    process.env.RESEND_FROM_EMAIL ||
    "Ironclad Roofing <leads@ironcladroofing.example>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        subject: `New roofing quote request — ${lead.fullName}`,
        text: Object.entries(lead)
          .map(([k, v]) => `${k}: ${String(v)}`)
          .join("\n"),
      }),
    });
    if (!res.ok) {
      console.error("[quote] Resend responded", res.status, await res.text());
    }
  } catch (error) {
    // Never fail the request because email delivery failed.
    console.error("[quote] Resend delivery error", error);
  }
}

export async function POST(req: Request) {
  const ip = getIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { success: false, error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request body." },
      { status: 400 }
    );
  }

  const parsed = quoteSchema.safeParse(body);
  if (!parsed.success) {
    // Honeypot or validation failure. If honeypot was tripped, pretend success
    // so bots get no signal; otherwise return field errors for the UI.
    const honeypotTripped = parsed.error.issues.some((i) =>
      i.path.includes("company")
    );
    if (honeypotTripped) {
      return NextResponse.json({ success: true }, { status: 200 });
    }
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { success: false, error: "Please fix the highlighted fields.", fieldErrors },
      { status: 422 }
    );
  }

  const { company: _company, ...lead } = parsed.data;
  const record = { ...lead, receivedAt: new Date().toISOString(), ip };

  // Server-side lead log (replace with a CRM/DB in production).
  console.log("[quote] New lead:", JSON.stringify(record));

  await maybeSendEmail(record);

  return NextResponse.json({ success: true }, { status: 200 });
}
