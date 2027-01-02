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
  whatsapp: "https://wa.me/919353060806",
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

export type NavSubItem = {
  label: string;
  href: string;
  note: string;
  external?: boolean;
};

export type NavItem = {
  label: string;
  href: string;
  items: readonly NavSubItem[];
};

export const navigation: readonly NavItem[] = [
  {
    label: "About",
    href: "/#about",
    items: [
      { label: "Why Tevanza", href: "/#about", note: "Structure, clarity and accountability" },
      { label: "The Founders", href: "/#founders", note: "Work directly with the builders" },
      { label: "Tevanza Standard", href: "/#standard", note: "How our process compares" },
    ],
  },
  {
    label: "Services",
    href: links.services,
    items: [
      { label: "All Services", href: links.services, note: "Scope, deliverables and timeline" },
      { label: "Website Design", href: `${links.services}#website-design`, note: "UI/UX, hierarchy and brand systems" },
      { label: "Website Development", href: `${links.services}#website-development`, note: "Next.js, React and performance" },
      { label: "Landing & Business", href: `${links.services}#landing-pages`, note: "Conversion pages and full sites" },
      { label: "Included & FAQ", href: `${links.services}#included`, note: "Everything bundled with a build" },
    ],
  },
  {
    label: "Our Approach",
    href: "/#approach",
    items: [
      { label: "6-Step Process", href: "/#approach", note: "From kickoff call to launch day" },
      { label: "Project Stages", href: `${links.services}#stages`, note: "Milestones and phase sign-offs" },
      { label: "Collaboration", href: `${links.services}#collaboration`, note: "Updates, reviews and handover" },
    ],
  },
  {
    label: "Our Work",
    href: links.work,
    items: [
      { label: "Work Showcase", href: links.work, note: "Live websites built for clients" },
      { label: "Synkyn Studios", href: "https://synkynstudios.com", note: "Film & creative studio, Bengaluru", external: true },
      { label: "BSM Security", href: "https://bsmsecurityagency.com", note: "Security & workforce agency, Goa", external: true },
      { label: "Start Your Project", href: links.discuss, note: "Claim the next open slot" },
    ],
  },
  {
    label: "Templates",
    href: links.templates,
    items: [
      { label: "All 58 Templates", href: links.templates, note: "Explore every industry concept" },
      { label: "Premium 3D", href: `${links.templates}#premium-3d`, note: "Karvane, Long Sunday, Sevrin, Quire, Saraab, Tevanza Residence, AUREL, ORBITAL" },
      { label: "Tech & SaaS", href: `${links.templates}#tech`, note: "Tillo, Fluxboard, Parley, Bytehook & more" },
      { label: "Learning & Kids", href: `${links.templates}#education`, note: "Tiny Orchard, Commit School & more" },
      { label: "Food & Property", href: `${links.templates}#food`, note: "Saffron Table, Studio Ferro & more" },
    ],
  },
  {
    label: "Contact",
    href: "/#contact",
    items: [
      { label: "Start a Project", href: "/#contact", note: "Tell us what you are building" },
      { label: "Email Directly", href: `mailto:${site.email}`, note: site.email },
      { label: "Terms & Process", href: links.terms, note: "Payments, scope and ownership" },
    ],
  },
];
