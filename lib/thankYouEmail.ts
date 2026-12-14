import { site } from "./config";
import { founders, projects, thankYou as copy } from "./content";
import type { Enquiry } from "./enquiry";

/*
 * Email clients need tables and inline styles, and many block images, so the design is
 * type and colour only. The style block adds phone sizes where it is supported.
 */
const sans = "font-family:'Inter Tight',Inter,'Helvetica Neue',Helvetica,Arial,sans-serif";
const mono = "font-family:'IBM Plex Mono',Consolas,Menlo,'Courier New',monospace";
const display = "font-family:Anton,Impact,'Arial Narrow',Arial,sans-serif";

const table = 'role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"';
const label = (text: string, color: string) =>
  `<p style="margin:0;${mono};font-size:12px;line-height:16px;letter-spacing:.5px;text-transform:uppercase;color:${color}"><span style="color:#ff6436">&#9679;</span>&nbsp; ${text}</p>`;
const heading = (text: string, color = "#171717") =>
  `<h2 class="h2" style="margin:0;${sans};font-size:30px;line-height:34px;font-weight:500;letter-spacing:-1px;color:${color}">${text}</h2>`;
const section = (background: string, content: string) =>
  `<tr><td class="pad" bgcolor="${background}" style="background:${background};padding:44px 40px">${content}</td></tr>`;
const number = (i: number) => String(i + 1).padStart(2, "0");

/**
 * The thank-you a visitor receives. It repeats only their picks from our own fixed lists:
 * echoing typed text would let anyone use the form to mail their words to strangers.
 */
export function thankYouEmail({ type, timing }: Pick<Enquiry, "type" | "timing">) {
  const picks = [type, timing].filter(Boolean);
  const names = founders.people.map((p) => p.name);

  const steps = copy.next
    .map(
      (step, i) => `<tr>
<td width="64" valign="top" style="padding:18px 0;border-top:1px solid #c9c7cc;${display};font-size:30px;line-height:30px;color:#171717">${number(i)}</td>
<td valign="top" style="padding:18px 0;border-top:1px solid #c9c7cc;${sans};font-size:17px;line-height:25px;color:#3c3a3e">${step}</td></tr>`,
    )
    .join("");

  const policy = copy.policy
    .map(
      ({ title, body }, i) => `<tr>
<td width="64" valign="top" style="padding:20px 0;border-top:1px solid #3c3a3e;${mono};font-size:13px;line-height:24px;color:#ff6436">${number(i)}</td>
<td valign="top" style="padding:20px 0;border-top:1px solid #3c3a3e;${sans}">
<p style="margin:0;font-size:18px;line-height:24px;color:#ffffff">${title}</p>
<p style="margin:6px 0 0;font-size:15px;line-height:23px;color:#c9c7cc">${body}</p></td></tr>`,
    )
    .join("");

  const work = projects
    .map(
      ({ name, domain, url }) => `<tr>
<td style="padding:16px 0;border-top:1px solid #c9c7cc;${sans};font-size:18px;line-height:24px"><a href="${url}" style="color:#171717;text-decoration:none">${name}</a></td>
<td align="right" style="padding:16px 0;border-top:1px solid #c9c7cc;${mono};font-size:12px;line-height:24px"><a href="${url}" style="color:#6b6a6c;text-decoration:underline">${domain}</a></td></tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only">
<title>${copy.subject}</title>
<style>
:root{color-scheme:light only}
@media (max-width:480px){.pad{padding:34px 22px!important}.h1{font-size:76px!important;line-height:80px!important}.h2{font-size:26px!important;line-height:30px!important}.outer{padding:0!important}}
</style></head>
<body style="margin:0;padding:0;background:#eeede8">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${copy.preview}${"&#847;&zwnj;&nbsp;".repeat(40)}</div>
<table ${table} bgcolor="#eeede8" style="background:#eeede8"><tr><td class="outer" align="center" style="padding:32px 12px">
<table ${table} style="max-width:600px;margin:0 auto">
${section(
  "#161616",
  `<p style="margin:0;${display};font-size:24px;line-height:28px;letter-spacing:.3px;color:#ffffff">TEVANZA<span style="color:#ff6436">.</span></p>
<h1 class="h1" style="margin:72px 0 0;${display};font-size:112px;line-height:116px;font-weight:400;letter-spacing:-1px;text-transform:uppercase;color:#ffffff">${copy.headline}</h1>
<p style="margin:22px 0 0;${sans};font-size:19px;line-height:28px;color:#e4e3e6">${copy.body}</p>`,
)}
<tr><td height="6" bgcolor="#ff6436" style="height:6px;font-size:0;line-height:0;background:#ff6436">&nbsp;</td></tr>
${
  picks.length
    ? section(
        "#ffffff",
        `${label(copy.selectedLabel, "#6b6a6c")}<p class="h2" style="margin:14px 0 0;${sans};font-size:30px;line-height:36px;letter-spacing:-1px;color:#171717">${picks.join("<br>")}</p>`,
      )
    : ""
}
${section("#f7f6f2", `${heading(copy.nextTitle)}<table ${table} style="margin-top:26px">${steps}</table>`)}
${section(
  "#161616",
  `${heading(copy.policyTitle, "#ffffff")}<p style="margin:12px 0 0;${sans};font-size:17px;line-height:25px;color:#c9c7cc">${copy.policyBody}</p>
<table ${table} style="margin-top:28px">${policy}</table>`,
)}
${section("#ffffff", `${heading(copy.workTitle)}<table ${table} style="margin-top:24px">${work}</table>`)}
${section(
  "#ff6436",
  `${heading(copy.replyTitle, "#161616")}<p style="margin:10px 0 0;${sans};font-size:18px;line-height:26px;color:#161616">${copy.replyBody}</p>
<p style="margin:26px 0 0;${sans};font-size:18px;line-height:26px;color:#161616">${names.join(" and ")}<br>Co-founders, ${site.name}</p>`,
)}
${section(
  "#161616",
  `<p style="margin:0;${sans};font-size:18px;line-height:26px;color:#ffffff">${site.meaning}</p>
<p style="margin:10px 0 0;${mono};font-size:13px;line-height:20px"><a href="mailto:${site.email}" style="color:#c9c7cc;text-decoration:underline">${site.email}</a></p>
<p style="margin:24px 0 0;${sans};font-size:13px;line-height:19px;color:#a2a2a2">${copy.ignore}</p>`,
)}
</table></td></tr></table></body></html>`;

  const text = [
    copy.headline,
    copy.body,
    picks.length && `${copy.selectedLabel}: ${picks.join(", ")}`,
    `${copy.nextTitle}\n${copy.next.map((s, i) => `${i + 1}. ${s}`).join("\n")}`,
    `${copy.policyTitle}\n${copy.policyBody}`,
    ...copy.policy.map(({ title, body }) => `${title}\n${body}`),
    `${copy.workTitle}\n${projects.map(({ name, url }) => `${name}: ${url}`).join("\n")}`,
    `${copy.replyTitle} ${copy.replyBody}`,
    `${names.join(" and ")}\nCo-founders, ${site.name}\n${site.meaning}\n${site.email}`,
    copy.ignore,
  ]
    .filter(Boolean)
    .join("\n\n");

  return { subject: copy.subject, html, text };
}
