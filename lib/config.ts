/**
 * Every URL on the site lives here.
 */

/** Set by Vercel at build time: the custom domain if there is one, otherwise *.vercel.app */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const site = {
  name: "Tevanza",
  meaning: "The tech that moves your business ahead.",
  descriptor: "Founder-Led Digital Studio",
  title: "Tevanza | Founder-Led Digital Studio",
  description:
    "Tevanza is a founder-led digital development and creative studio. Two founders, a structured process, transparent communication and clear accountability from first discussion to handover.",
  url: host ? `https://${host}` : "http://localhost:3000", // link previews and canonical URLs
  email: "tevanza@zohomail.in", // enquiries from the contact form go here
  linkedin: "https://www.linkedin.com/in/tevanza/",
  instagram: "https://www.instagram.com/tevanza.official",
} as const;

export const links = {
  discuss: "/#contact",
  services: "/services/",
  work: "/work/",
  templates: "/templates/",
  terms: "/terms/",
} as const;

export const navigation = [
  { label: "About", href: "/#about" },
  { label: "Services", href: links.services },
  { label: "Our Approach", href: "/#approach" },
  { label: "Our Work", href: links.work },
  { label: "Templates", href: links.templates },
  { label: "Contact", href: "/#contact" },
] as const;
