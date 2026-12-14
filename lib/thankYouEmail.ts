import { links, site } from "./config";
import { founders, thankYou as copy } from "./content";

/*
 * Email clients need tables and inline styles, and many block images, so the design is type
 * and colour only. It fills the reading pane on a computer, with the two links side by side.
 * The style block stacks them and resizes the type on phones.
 */
const sans = "font-family:'Inter Tight',Inter,'Helvetica Neue',Helvetica,Arial,sans-serif";
const display = "font-family:Anton,Impact,'Arial Narrow',Arial,sans-serif";
const table = 'role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"';
const html = (s: string) => s.replace(/&/g, "&amp;");

/** The thank-you a visitor receives. It repeats nothing they typed, so it can't carry spam. */
export function thankYouEmail() {
  const names = founders.people.map((p) => p.name).join(" and ");
  const work = new URL(links.work, site.url).href;
  const terms = new URL(links.terms, site.url).href;

  const panel = (title: string, body: string, url: string, background: string) =>
    `<td class="col" width="50%" valign="top" bgcolor="${background}" style="background:${background};padding:52px 56px">
<a href="${url}" style="display:block;text-decoration:none;color:#171717">
<span class="h2" style="display:block;${sans};font-size:36px;line-height:40px;letter-spacing:-1.2px;color:#171717">${html(title)}</span>
<span style="display:block;margin-top:12px;${sans};font-size:17px;line-height:25px;color:#5a595c">${html(body)}</span>
<span style="display:block;margin-top:26px;${sans};font-size:16px;line-height:24px;color:#171717;text-decoration:underline;word-break:break-word">${url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span>
</a></td>`;

  return {
    subject: copy.subject,
    html: `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only">
<title>${copy.subject}</title>
<style>
:root{color-scheme:light only}
@media (max-width:680px){
.col{display:block!important;width:auto!important;padding:34px 24px!important}
.pad{padding-left:24px!important;padding-right:24px!important}
.h1{margin-top:64px!important;font-size:84px!important;line-height:86px!important}
.h2{font-size:28px!important;line-height:32px!important}
.lead{font-size:18px!important;line-height:27px!important}
.right{text-align:left!important;padding-top:0!important}
}
</style></head>
<body style="margin:0;padding:0;background:#161616">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${copy.preview}${"&#847;&zwnj;&nbsp;".repeat(40)}</div>
<table ${table} bgcolor="#161616" style="width:100%;background:#161616">
<tr><td class="pad" colspan="2" style="padding:44px 56px 56px">
<p style="margin:0;${display};font-size:26px;line-height:30px;color:#ffffff">TEVANZA<span style="color:#ff6436">.</span></p>
<h1 class="h1" style="margin:88px 0 0;${display};font-size:148px;line-height:150px;font-weight:400;letter-spacing:-1px;text-transform:uppercase;color:#ffffff">${copy.headline}</h1>
<p class="lead" style="margin:26px 0 0;max-width:680px;${sans};font-size:21px;line-height:31px;color:#e4e3e6">${copy.body}</p>
</td></tr>
<tr><td colspan="2" height="6" bgcolor="#ff6436" style="height:6px;font-size:0;line-height:0;background:#ff6436">&nbsp;</td></tr>
<tr>${panel(copy.workTitle, copy.workBody, work, "#ffffff")}${panel(copy.termsTitle, copy.termsBody, terms, "#eeede8")}</tr>
<tr>
<td class="col" width="50%" valign="top" style="padding:44px 56px 28px;${sans};font-size:17px;line-height:26px;color:#ffffff">${names}<br><span style="color:#c9c7cc">Co-founders, ${site.name}</span></td>
<td class="col right" width="50%" valign="top" align="right" style="padding:44px 56px 28px;${sans};font-size:17px;line-height:26px;color:#ffffff;text-align:right">${copy.reply}<br><a href="mailto:${site.email}" style="color:#c9c7cc;text-decoration:underline">${site.email}</a></td>
</tr>
<tr><td class="pad" colspan="2" style="padding:0 56px 40px;${sans};font-size:13px;line-height:19px;color:#a2a2a2">${copy.ignore}</td></tr>
</table></body></html>`,
    text: [
      copy.headline,
      copy.body,
      `${copy.workTitle}: ${work}`,
      `${copy.termsTitle}: ${terms}`,
      copy.reply,
      `${names}\nCo-founders, ${site.name}\n${site.email}`,
      copy.ignore,
    ].join("\n\n"),
  };
}
