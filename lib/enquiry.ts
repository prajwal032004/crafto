import { site } from "./config";

export type Enquiry = {
  name: string;
  email: string;
  type: string;
  timing: string;
  message: string;
};
export type MailClient = "gmail" | "outlook" | "app";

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
    e.email.trim() && `Reply to: ${e.email.trim()}`,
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
