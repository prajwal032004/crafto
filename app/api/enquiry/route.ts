import { enquiry as copy } from "@/lib/content";
import { MESSAGE_LIMIT, validate, type Enquiry } from "@/lib/enquiry";
import { sendEnquiry } from "@/lib/mail";
import { templates } from "@/lib/templates/list";

export const maxDuration = 45;

const WINDOW = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
/** Per server instance, so a speed bump against abuse rather than a hard limit. */
const recent = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  for (const [key, times] of recent) {
    if (now - times[times.length - 1] > WINDOW) recent.delete(key);
  }
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (times.length >= MAX_PER_WINDOW) return true;
  recent.set(ip, [...times, now]);
  return false;
}

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && URL.parse(origin)?.host !== request.headers.get("host")) {
    return fail(403, "forbidden");
  }

  const raw = await request.text();
  if (raw.length > 10_000) return fail(413, "too large");
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(raw);
    if (!data || typeof data !== "object") throw new Error();
  } catch {
    return fail(400, "invalid");
  }

  const line = (key: string, max: number) =>
    String(data[key] ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
  const pick = (key: string, options: readonly string[]) =>
    options.includes(String(data[key])) ? String(data[key]) : "";

  const values: Enquiry = {
    name: line("name", 80),
    email: line("email", 120),
    whatsapp: line("whatsapp", 24),
    type: pick("type", copy.types),
    timing: pick("timing", copy.timings),
    message: String(data.message ?? "").trim().slice(0, MESSAGE_LIMIT),
    template: pick("template", templates.map((t) => t.name)),
    agreed: data.agreed === true,
  };
  if (Object.keys(validate(values)).length) return fail(400, "invalid");

  // People never see this field; bots fill it. Answer as normal and send nothing.
  if (data.website) return Response.json({ confirmed: false });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (limited(ip)) return fail(429, "too many");

  try {
    return Response.json(await sendEnquiry(values));
  } catch (error) {
    console.error("Enquiry email failed:", error instanceof Error ? error.message : error);
    return fail(502, "not sent");
  }
}
