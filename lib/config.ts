/**
 * Every URL on the site lives here.
 * Values marked PLACEHOLDER must be replaced before launch.
 */
export const site = {
  name: "Tevanza",
  meaning: "The tech that moves your business ahead.",
  descriptor: "Founder-Led Digital Studio",
  title: "Tevanza | Founder-Led Digital Studio",
  description:
    "Tevanza is a founder-led digital development and creative studio. Two founders, a structured process, transparent communication and clear accountability from first discussion to handover.",
  url: "https://tevanza.example", // PLACEHOLDER: production domain, used for Open Graph
  email: "tevanza@zohomail.in", // enquiries from the contact form go here
} as const;

export const links = {
  discuss: "/#contact",
  work: "/work/",
} as const;

export const navigation = [
  { label: "About", href: "/#about" },
  { label: "Our Approach", href: "/#approach" },
  { label: "Our Work", href: links.work },
  { label: "Contact", href: "/#contact" },
] as const;
