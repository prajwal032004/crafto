import "server-only";
import nodemailer from "nodemailer";
import { site } from "./config";
import { composeEmail, type Enquiry } from "./enquiry";
import { legal } from "./legal";
import { thankYouEmail } from "./thankYouEmail";

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`).replace(/\n/g, "<br>");

const layout = (title: string, content: string) => `<!doctype html>
<html lang="en"><body style="margin:0;background:#f7f6f2;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#161616">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff">
<tr><td style="background:#161616;padding:22px 28px;color:#ffffff;font-size:20px;font-weight:bold;letter-spacing:1px">TEVANZA<span style="color:#ff6436">.</span></td></tr>
<tr><td style="padding:30px 28px;font-size:16px;line-height:1.5">
<h1 style="margin:0 0 20px;font-size:24px;line-height:1.2">${title}</h1>${content}</td></tr>
</table></body></html>`;

/** Reads a setting, forgiving spaces or quotes picked up when it was pasted. */
const setting = (key: string) => process.env[key]?.trim().replace(/^(["'])(.*)\1$/, "$2");

/** Sends the enquiry to the studio inbox, then a separate thank-you to the visitor. */
export async function sendEnquiry(enquiry: Enquiry) {
  const user = setting("ZOHO_USER");
  const pass = setting("ZOHO_APP_PASSWORD");
  if (!user || !pass) throw new Error("ZOHO_USER and ZOHO_APP_PASSWORD are not set");

  const transport = nodemailer.createTransport({
    host: "smtp.zoho.in",
    port: 465,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });

  const { subject, body } = composeEmail(enquiry);
  const rows = [
    ["Name", enquiry.name],
    ["Email", enquiry.email],
    ["WhatsApp", enquiry.whatsapp],
    ["Project", enquiry.type],
    ["Timing", enquiry.timing],
    ["Template", enquiry.template],
    ["Terms", `Agreed to the Terms of Service dated ${legal.updated}`],
  ].filter(([, value]) => value);

  // WhatsApp links only work with a country code.
  const chat = enquiry.whatsapp.startsWith("+")
    ? ` Or <a href="https://wa.me/${enquiry.whatsapp.replace(/\D/g, "")}" style="color:#161616">open a WhatsApp chat</a>.`
    : "";

  await transport.sendMail({
    from: { name: `${site.name} website`, address: user },
    to: site.email,
    replyTo: { name: enquiry.name, address: enquiry.email },
    subject,
    text: body,
    html: layout(
      "New project enquiry",
      `<table role="presentation" cellpadding="0" cellspacing="0" style="font-size:16px;line-height:1.5">${rows
        .map(
          ([label, value]) =>
            `<tr><td style="padding:4px 20px 4px 0;color:#6b6a6c;vertical-align:top">${label}</td><td style="padding:4px 0">${escape(value)}</td></tr>`,
        )
        .join("")}</table>
<p style="margin:22px 0 0;padding-top:22px;border-top:1px solid #dddce0">${escape(enquiry.message)}</p>
<p style="margin:26px 0 0;color:#6b6a6c;font-size:14px">Press reply to answer ${escape(enquiry.name)} directly.${chat}</p>`,
    ),
  });

  try {
    await transport.sendMail({
      from: { name: site.name, address: user },
      to: enquiry.email,
      replyTo: site.email,
      ...thankYouEmail(),
      headers: { "Auto-Submitted": "auto-replied" },
    });
    return { confirmed: true };
  } catch (error) {
    console.error("Confirmation email failed:", error instanceof Error ? error.message : error);
    return { confirmed: false };
  }
}
