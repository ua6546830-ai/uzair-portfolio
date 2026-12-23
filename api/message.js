// Sends the contact form and the rating to Uzair's inbox. Needs one setting on Vercel: RESEND_API_KEY (a free key from resend.com).
// Without it, GET says { ready: false } and the page offers WhatsApp and email instead. Nothing is stored and nothing is logged here
const TO = process.env.CONTACT_TO || "dr.uzair.m.ahmad@gmail.com";
const FROM = process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>";
const NAMES = ["", "needs work", "fair", "good", "very good", "excellent"];
const seen = new Map(); // a soft limit for each address, kept only in memory: 5 sends in 10 minutes
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const line = (x, max) => (typeof x === "string" ? x.replace(/[\r\n\t]+/g, " ").trim().slice(0, max) : "");

export function GET() { return json({ ready: !!process.env.RESEND_API_KEY }); }

export async function POST(request) {
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  let from; try { from = new URL(request.headers.get("origin")).host; } catch {}
  if (!from || from !== host) return json({ error: "origin" }, 403);
  if (!(request.headers.get("content-type") || "").startsWith("application/json")) return json({ error: "type" }, 415);
  const raw = await request.text(); if (raw.length > 8000) return json({ error: "size" }, 413);
  let b; try { b = JSON.parse(raw); } catch { return json({ error: "json" }, 400); }
  if (!b || typeof b !== "object") return json({ error: "json" }, 400);
  if (b.company || !(b.took > 2500)) return json({ ok: true }); // a robot filled the hidden box, or answered faster than a person can

  const name = line(b.name, 80), reach = line(b.reach, 120), text = typeof b.text === "string" ? b.text.trim().slice(0, 2000) : "";
  const stars = Number.isInteger(b.stars) && b.stars >= 1 && b.stars <= 5 ? b.stars : 0;
  if (b.kind === "rating" ? !stars : !(b.kind === "message" && name && reach && text)) return json({ error: "fields" }, 400);

  const key = process.env.RESEND_API_KEY; if (!key) return json({ error: "not set up" }, 503);
  const ip = (request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for") || "").split(",")[0], now = Date.now();
  const times = (seen.get(ip) || []).filter((t) => now - t < 600000); if (times.length >= 5) return json({ error: "slow down" }, 429);
  if (seen.size > 500) seen.clear(); seen.set(ip, [...times, now]);

  const mail = b.kind === "rating"
    ? { subject: `Portfolio rating: ${stars} of 5`, text: `Someone rated your portfolio ${stars} of 5 (${NAMES[stars]}).` }
    : { subject: `Portfolio message from ${name}`, text: `${text}\n\nFrom: ${name}\nReply to: ${reach}`, ...(/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(reach) && { reply_to: reach }) };
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: `Bearer ${key}`, "content-type": "application/json" }, body: JSON.stringify({ from: FROM, to: [TO], ...mail }), signal: AbortSignal.timeout(9000) });
    return r.ok ? json({ ok: true }) : json({ error: "mail" }, 502);
  } catch { return json({ error: "mail" }, 502); }
}
