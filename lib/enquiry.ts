import { links, site } from "./config";
import { legal } from "./legal";

export type Enquiry = {
  name: string;
  email: string;
  /** Optional */
  whatsapp: string;
  type: string;
  timing: string;
  message: string;
  /** Name of the template they came from, if any */
  template: string;
  /** Ticked "I agree to the Terms of Service" */
  agreed: boolean;
};
export type MailClient = "gmail" | "outlook" | "app";

export type Errors = Partial<Record<"name" | "email" | "whatsapp" | "message" | "agreed", string>>;

/** Used by the form and again on the server. The email pattern allows one plain address only. */
export function validate(v: Enquiry): Errors {
  const errors: Errors = {};
  if (!v.name.trim()) errors.name = "Enter your name.";
  if (!/^[\w.!#$%&'*+/=?^`{|}~-]+@[a-z\d-]+(\.[a-z\d-]+)+$/i.test(v.email.trim())) {
    errors.email = "Enter an email address like name@company.com.";
  }
  const phone = v.whatsapp.trim();
  const digits = phone.replace(/\D/g, "").length;
  if (phone && (!/^\+?[\d\s().-]+$/.test(phone) || digits < 7 || digits > 15)) {
    errors.whatsapp = "Enter a number like +91 98765 43210, or leave this empty.";
  }
  if (!v.message.trim()) errors.message = "Tell us a little about the project.";
  if (!v.agreed) errors.agreed = "Please tick this box to agree before sending.";
  return errors;
}

/** Keeps the encoded link short enough for Windows mail handlers. */
export const MESSAGE_LIMIT = 1000;

export function composeEmail(e: Enquiry) {
  const name = e.name.trim();
  const subject = [e.type || "Project", "enquiry", name && `from ${name}`]
    .filter(Boolean)
    .join(" ");
  const details = [
    e.type && `Project type: ${e.type}`,
    e.timing && `Timing: ${e.timing}`,
    e.template && `Template they like: ${e.template}`,
    e.email.trim() && `Reply to: ${e.email.trim()}`,
    e.whatsapp.trim() && `WhatsApp: ${e.whatsapp.trim()}`,
    e.agreed &&
      `I agree to the Terms of Service (${legal.updated}): ${new URL(links.terms, site.url).href}`,
  ].filter(Boolean);

  const body = ["Hi Tevanza,", e.message.trim(), details.join("\n"), name && `Regards,\n${name}`]
    .filter(Boolean)
    .join("\n\n");

  return { to: site.email, subject, body };
}

export function composeUrl(client: MailClient, e: Enquiry) {
  const { to, subject, body } = composeEmail(e);
  const q = encodeURIComponent;
  const text = q(body.replace(/\r?\n/g, "\r\n"));

  switch (client) {
    case "gmail":
      return `https://mail.google.com/mail/?view=cm&fs=1&to=${q(to)}&su=${q(subject)}&body=${text}`;
    case "outlook":
      return `https://outlook.live.com/mail/0/deeplink/compose?to=${q(to)}&subject=${q(subject)}&body=${text}`;
    case "app":
      return `mailto:${to}?subject=${q(subject)}&body=${text}`;
  }
}
