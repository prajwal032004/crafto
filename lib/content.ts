export const hero = {
  eyebrow: "The Tevanza Difference",
  headline: "The craftsmanship you deserve.",
  body: "Tevanza combines hands-on technical expertise with a structured approach to project execution. From the initial discussion to final delivery, every project is managed with clarity, accountability and attention to detail.",
};

export const why = {
  eyebrow: "Why Tevanza",
  headline: "More Than Just Getting Things Done.",
  body: "We don't just build projects. We bring structure, accountability, transparency and a professional working process to every engagement.",
};

export type Differentiator = {
  id: "structure" | "communication" | "phases" | "timelines" | "founders" | "accountability";
  number: string;
  title: string;
  body: string;
};

export const differentiators: Differentiator[] = [
  {
    id: "structure",
    number: "01",
    title: "Structured Project Execution",
    body: "Every project follows a clearly defined workflow, with established milestones, deliverables and responsibilities from the outset. This keeps the work organised and expectations aligned at every stage.",
  },
  {
    id: "communication",
    number: "02",
    title: "Transparent Communication",
    body: "Regular progress updates, scheduled discussions and clear communication channels ensure that clients stay informed. You will know where your project stands, what has been completed and what comes next.",
  },
  {
    id: "phases",
    number: "03",
    title: "Phase-Wise Development",
    body: "We divide projects into manageable phases, making the development process easier to follow. Each phase has clear objectives and deliverables, giving clients visibility into the project's progress.",
  },
  {
    id: "timelines",
    number: "04",
    title: "Commitment to Timelines",
    body: "We work towards mutually agreed deadlines and planned milestones. Should additional requirements, scope changes or delayed approvals affect the schedule, we communicate the impact clearly and agree on the next steps.",
  },
  {
    id: "founders",
    number: "05",
    title: "Hands-On Expertise",
    body: "Our founders remain directly involved in project execution, bringing practical experience and hands-on attention to the work. Clients work closely with the people responsible for shaping and delivering their project.",
  },
  {
    id: "accountability",
    number: "06",
    title: "Accountability Beyond Delivery",
    body: "Our responsibility goes beyond completing a task. We value professional conduct, dependable communication and support throughout the agreed engagement, including a clear handover at completion.",
  },
];

export const approach = {
  eyebrow: "How We Work",
  headline: "A Clear Process. From First Discussion to Final Delivery.",
  body: "Every project is different, but our approach remains consistent. We follow a structured process that keeps objectives clear, progress visible and deliverables aligned with expectations.",
};

export type Stage = { number: string; title: string; body: string };

export const stages: Stage[] = [
  {
    number: "01",
    title: "Understanding the Requirements",
    body: "We begin by understanding your objectives, expectations, project scope and business requirements.",
  },
  {
    number: "02",
    title: "Planning & Strategy",
    body: "We define the project roadmap, deliverables, milestones and estimated timelines before execution begins.",
  },
  {
    number: "03",
    title: "Design & Development",
    body: "We bring the plan to life through clearly defined development phases, keeping the work aligned with the agreed requirements.",
  },
  {
    number: "04",
    title: "Review & Refinement",
    body: "We share progress, gather feedback and incorporate revisions agreed within the project scope.",
  },
  {
    number: "05",
    title: "Testing & Quality Assurance",
    body: "Before delivery, we review the project's functionality, performance and overall quality to ensure it meets the agreed requirements.",
  },
  {
    number: "06",
    title: "Final Delivery & Handover",
    body: "We deliver the completed project with the necessary handover, documentation and any post-delivery support included in the agreed engagement.",
  },
];

export const standard = {
  eyebrow: "The Tevanza Standard",
  headline: "Not Just Another Freelance Experience.",
  body: "We understand that clients need more than someone who can complete a task. They need a reliable team, a clear process and confidence that their project is being handled responsibly. That is what we aim to provide.",
  concernLabel: "Common Client Concerns",
  tevanzaLabel: "The Tevanza Approach",
  rows: [
    {
      concern: "Unclear project timelines",
      tevanza: "Clearly defined milestones and delivery schedules.",
    },
    {
      concern: "Inconsistent communication",
      tevanza: "Regular updates and scheduled discussions.",
    },
    {
      concern: "Limited visibility into project progress",
      tevanza: "Phase-wise execution and clear progress tracking.",
    },
    {
      concern: "Unclear responsibilities",
      tevanza: "Defined scope, deliverables and expectations.",
    },
    {
      concern: "Last-minute surprises",
      tevanza: "Transparent communication about changes, dependencies and potential delays.",
    },
  ],
};

export const closing = {
  eyebrow: "Built on Better Working Relationships",
  headline: "Good Work Starts with a Better Working Relationship.",
  body: "We believe a successful project requires more than technical capabilities. It takes clear communication, a disciplined approach and a shared commitment to delivering what has been agreed. At Tevanza, we bring these principles into every project we undertake.",
  primary: "Let's Discuss Your Project",
  secondary: "Explore Our Work",
};

export const enquiry = {
  eyebrow: "Contact",
  headline: "Tell Us About Your Project.",
  body: "Fill this in and it goes straight to our inbox. We'll send a confirmation to your email, then reply there.",
  types: ["Website", "Web application", "Design", "Consultation", "Something else"],
  timings: ["As soon as possible", "In 1 to 3 months", "Still planning"],
  submit: "Send enquiry",
  note: "Your details are only used to answer your enquiry.",
  extraCosts:
    "We help you set up your domain, hosting and other tools if you need it. That help is included. Third-party subscription costs are paid separately.",
} as const;

/** Shown when the server can't send an enquiry, so the visitor emails it instead. */
export const sendFailed = {
  label: "Server issue",
  title: "Use email.",
  body: "There's a server issue on our side, so your enquiry wasn't sent. We've already written the email for you. Open it and press send.",
};

/** The thank-you pop-up and the email a visitor receives after sending the form. */
export const thankYou = {
  subject: "Thank you for contacting Tevanza",
  preview: "We have received your enquiry and will respond by email.",
  headline: "Thank you.",
  body: "We have received your enquiry and appreciate your interest in working with Tevanza. Our team will review the details and respond by email.",
  workTitle: "See our work",
  workBody: "Websites we have built, live now.",
  termsTitle: "Terms & Policy",
  termsBody: "How we work with clients, and how we treat your details.",
  reply: "Anything to add? Just reply to this email.",
  ignore: "You received this because your address was entered in the enquiry form on our website. If that wasn't you, you can ignore this email.",
};

type Picture = { src: string; width: number; height: number };

export type Project = {
  name: string;
  domain: string;
  url: string;
  body: string;
  /** Full-length capture, scrolled inside the hero monitor */
  image: Picture;
  /** First screen only, shown on the work page */
  still: Picture;
};

export const work = {
  title: "Our Work",
  headline: "Two websites, live now.",
  body: "Here is the first screen of each. Open either one to see the whole site at work.",
  next: {
    title: "The next one might be yours.",
    body: "This space is open. Tell us what you want to build and we'll start with a conversation.",
    action: "Start your project",
    domain: "yourwebsite.com",
  },
};

export const projects: Project[] = [
  {
    name: "Synkyn Studios",
    domain: "synkynstudios.com",
    url: "https://synkynstudios.com",
    body: "The website of a film and creative production studio in Bengaluru.",
    image: { src: "/work/synkyn-studios.webp", width: 1280, height: 4525 },
    still: { src: "/work/synkyn-studios-first.webp", width: 1920, height: 1200 },
  },
  {
    name: "BSM Security",
    domain: "bsmsecurityagency.com",
    url: "https://bsmsecurityagency.com",
    body: "The website of a security and workforce services agency based in Goa.",
    image: { src: "/work/bsm-security.webp", width: 1280, height: 6035 },
    still: { src: "/work/bsm-security-first.webp", width: 1920, height: 1200 },
  },
];

export const notFound = {
  headline: "This page was never drawn up.",
  body: "The link may be out of date, or the address may have a typo. The rest of the site is right where we left it.",
  home: "Back to home",
  contact: "Contact us",
};

export const templatesPage = {
  eyebrow: "Tevanza Templates",
  title: "Pick your direction.",
  lead: "Explore working websites by industry. Try a design, then tell us what fits your brand.",
  built: "Built around your brand",
  setup: "We help with setup and deployment when you need it. Domains, hosting and any other third-party subscriptions are paid to those companies separately.",
  premium: "Choose a preview, then open the site to explore it in 3D. We quote each experience separately.",
  premiumDetails: {
    karvane: "Scroll from night to sunrise around the car, open its doors, take it to pieces, then build your own.",
    "long-sunday": "Glide through five furnished rooms, draw the curtains, then move the furniture into a room of your own.",
    sevrin: "A watch that keeps your real time, lit like a studio shot. Turn it, open the back, take the movement apart and build your own.",
    quire: "A laptop you open and actually use: type on its keys as evening falls, engrave your name, test its screen, play its speakers and drain its battery.",
    saraab: "Fly over Dubai from above at golden hour, from the Palm to the Creek, then follow your own flight into the city.",
    "tevanza-residence": "Walk through a furnished house among the palms, switch day to night, then drive to Tevanza station in time for the train.",
    orbital: "Count down and fly a rocket to orbit from Sriharikota or Florida, follow Chandrayaan-3 to the Moon, and turn four real spacecraft by hand.",
    aurel: "Fly down to a 78 metre yacht, drift through her cabins, look inside the hull, choose her finish, then take the helm and sail between six islands.",
  } as Record<string, string>,
  note: "Every template is a concept design with a fictional brand.",
  closing: "Seen one you like?",
  closingTitle: "Let's make it yours.",
  closingBody: "Tell us which template caught your eye. We'll adapt the direction to your brand, content and goals, and build it properly, not paste it.",
} as const;

export const founders = {
  eyebrow: "Founders",
  headline: "You work directly with the people who build it.",
  role: "Co-founder",
  people: [
    { name: "Prajwal A B", focus: "Technology and Development", photo: "/founders/prajwal-a-b.webp", portfolio: "https://prajwalportfolio.pythonanywhere.com/" },
    { name: "Pratik G", focus: "Digital Strategy and Project Development", photo: "/founders/pratik-g.webp", portfolio: "https://pratikportfolio.pythonanywhere.com/" },
  ],
} as const;
