export interface Enquiry { name: string; email: string; interest: string; message: string }
export const INTERESTS = ['Private viewing', 'Charter', 'Ownership', 'Press'] as const;
/** The same rules run in the browser and on the server. */
export function check(e: Enquiry) {
  const out: Partial<Record<keyof Enquiry, string>> = {};
  if (e.name.trim().length < 2) out.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.email.trim())) out.email = 'Enter an email address, like name@company.example.';
  if (!(INTERESTS as readonly string[]).includes(e.interest)) out.interest = 'Choose what you are interested in.';
  if (e.message.trim().length < 10) out.message = 'Write a sentence or two, so we know how to help.';
  return out;
}
