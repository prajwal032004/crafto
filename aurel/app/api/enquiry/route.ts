import { appendFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { check, type Enquiry } from '@/lib/enquiry';

const hits = new Map<string, number[]>();
/** At most five messages from one address every ten minutes, per server instance. */
function limited(ip: string) { const now = Date.now(), list = (hits.get(ip) ?? []).filter((t) => now - t < 600_000); list.push(now); hits.set(ip, list); if (hits.size > 5000) hits.clear(); return list.length > 5; }

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return Response.json({ error: 'The form could not be read.' }, { status: 400 }); }
  if (!body || typeof body !== 'object') return Response.json({ error: 'The form could not be read.' }, { status: 400 });
  if (body.website) return Response.json({ ok: true }); // filled in only by bots
  const text = (k: keyof Enquiry, max: number) => String(body[k] ?? '').trim().slice(0, max);
  const e: Enquiry = { name: text('name', 120), email: text('email', 200), interest: text('interest', 40), message: text('message', 4000) };
  const fields = check(e); if (Object.keys(fields).length) return Response.json({ error: 'Some details need another look.', fields }, { status: 422 });
  if (limited(req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local')) return Response.json({ error: 'Too many messages in a short time. Try again in ten minutes.' }, { status: 429 });

  const record = { ...e, finish: text('finish' as keyof Enquiry, 200), at: new Date().toISOString() }, hook = process.env.ENQUIRY_WEBHOOK_URL;
  try {
    if (hook) { const r = await fetch(hook, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(record), signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(`webhook answered ${r.status}`); }
    else if (process.env.NODE_ENV === 'development' || process.env.ENQUIRY_SAVE_LOCALLY === '1') { const dir = join(process.cwd(), '.data'); await mkdir(dir, { recursive: true }); await appendFile(join(dir, 'enquiries.jsonl'), JSON.stringify(record) + '\n', 'utf8'); }
    else return Response.json({ error: 'Enquiries are not connected on this site yet, so your message was not sent.' }, { status: 503 });
  } catch (err) { console.error('enquiry failed', err); return Response.json({ error: 'Your message could not be delivered. Please try again.' }, { status: 502 }); }
  return Response.json({ ok: true });
}
