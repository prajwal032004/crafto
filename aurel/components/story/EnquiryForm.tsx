'use client';
import { useRef, useState, type FormEvent } from 'react';
import { CONCEPT } from '@/lib/base';
import { check, INTERESTS, type Enquiry } from '@/lib/enquiry';
import { DECKS, HIDES, HULLS, useStore, VENEERS } from '@/lib/store';

const EMPTY: Enquiry = { name: '', email: '', interest: '', message: '' };
const nameOf = (a: readonly { id: string; name: string }[], id: string) => a.find((x) => x.id === id)?.name ?? id;

export function EnquiryForm() {
  const [v, setV] = useState(EMPTY), [err, setErr] = useState<Partial<Record<keyof Enquiry, string>>>({}), [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle'), [fail, setFail] = useState(''), form = useRef<HTMLFormElement>(null), look = useStore((s) => s.look);
  const finish = `${nameOf(HULLS, look.hull)} hull, ${nameOf(DECKS, look.deck).toLowerCase()}, ${nameOf(VENEERS, look.veneer).toLowerCase()} joinery, ${nameOf(HIDES, look.hide).toLowerCase()} leather`;
  const put = (k: keyof Enquiry) => (e: { target: { value: string } }) => { setV({ ...v, [k]: e.target.value }); if (err[k]) setErr({ ...err, [k]: undefined }); };
  const show = (bad: typeof err) => { setErr(bad); const first = Object.keys(bad)[0]; if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); };
  async function send(e: FormEvent) {
    e.preventDefault(); setFail(''); const bad = check(v); if (Object.keys(bad).length) { show(bad); return; } if (CONCEPT) { setState('sent'); setV(EMPTY); return; } setState('sending');
    try {
      const website = (form.current?.elements.namedItem('website') as HTMLInputElement | null)?.value, r = await fetch('/api/enquiry', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...v, finish, website }) }), d = (await r.json().catch(() => ({}))) as { error?: string; fields?: typeof err };
      if (!r.ok) { setState('idle'); if (d.fields) show(d.fields); setFail(d.error ?? 'Your message could not be sent. Please try again.'); return; } setState('sent'); setV(EMPTY);
    } catch { setState('idle'); setFail('There is no connection right now. Your message is still here, so try again in a moment.'); }
  }
  if (state === 'sent' && CONCEPT) return <div className="sent" role="status"><h3>This is a concept website, so nothing was sent.</h3><p>On a real site your message would arrive with your finish: {finish}.</p><button type="button" className="btn btn-line" onClick={() => setState('idle')}>Back to the form</button></div>;
  if (state === 'sent') return <div className="sent" role="status"><h3>Your enquiry is in.</h3><p>It was saved with your finish: {finish}.</p><button type="button" className="btn btn-line" onClick={() => setState('idle')}>Write another</button></div>;
  const field = (k: 'name' | 'email', label: string, type: string, auto: string) => <div className="field"><label htmlFor={`f-${k}`}>{label}</label><input id={`f-${k}`} name={k} type={type} autoComplete={auto} value={v[k]} onChange={put(k)} aria-invalid={!!err[k]} aria-describedby={err[k] ? `e-${k}` : undefined} />{err[k] && <p className="error" id={`e-${k}`}>{err[k]}</p>}</div>;
  return (
    <form ref={form} className="form" onSubmit={send} noValidate>
      {field('name', 'Name', 'text', 'name')}{field('email', 'Email', 'email', 'email')}
      <div className="field"><label htmlFor="f-interest">Interested in</label><select id="f-interest" name="interest" value={v.interest} onChange={put('interest')} aria-invalid={!!err.interest} aria-describedby={err.interest ? 'e-interest' : undefined}><option value="" disabled>Choose one</option>{INTERESTS.map((i) => <option key={i}>{i}</option>)}</select>{err.interest && <p className="error" id="e-interest">{err.interest}</p>}</div>
      <div className="field"><label htmlFor="f-message">Message</label><textarea id="f-message" name="message" rows={4} value={v.message} onChange={put('message')} aria-invalid={!!err.message} aria-describedby={err.message ? 'e-message' : undefined} />{err.message && <p className="error" id="e-message">{err.message}</p>}</div>
      <input className="sr" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p className="note">Sent with your finish: {finish}.</p>
      {fail && <p className="error" role="alert">{fail}</p>}
      <button className="btn btn-solid" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Send enquiry'}</button>
    </form>
  );
}
