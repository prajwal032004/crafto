/** Everything on the Services page. */

export type ServiceArt = "design" | "develop" | "landing" | "business" | "revamp" | "consult";

export type Service = {
  slug: string;
  index: string;
  title: string;
  intro: string;
  visual: ServiceArt;
  points: { title: string; text: string }[];
  note?: string;
};

export const servicesPage = {
  eyebrow: "Services",
  title: ["Everything you need", "to launch a website", "worth remembering."],
  intro:
    "From the first wireframe to launch day — here's exactly what we do, what you get and how we'll work together.",
  closing: "Your next website starts with a conversation.",
  closingLabel: "Let's build something.",
} as const;

export const services: Service[] = [
  {
    slug: "website-design",
    index: "01",
    title: "Website Design",
    intro:
      "Great design is structure before it is decoration. We plan how people move through your site, what they need to see and when — then shape a visual language that is unmistakably yours.",
    visual: "design",
    points: [
      { title: "UI/UX design", text: "Interfaces designed around how real people read, scan, tap and decide." },
      { title: "Layout planning", text: "Wireframes and content hierarchy that give every section a clear job." },
      { title: "Visual design", text: "Typography, colour, spacing and imagery composed into a cohesive system." },
      { title: "Brand consistency", text: "Your existing identity carried faithfully across every page and state." },
      { title: "Responsive planning", text: "Mobile, tablet and desktop layouts considered from the very first sketch." },
      { title: "Conversion-focused", text: "Clear calls to action, trust signals and friction removed where it matters." },
      { title: "User journey", text: "Mapped paths from first visit to enquiry so nobody gets lost." },
    ],
  },
  {
    slug: "website-development",
    index: "02",
    title: "Website Development",
    intro:
      "We turn designs into production websites with modern frameworks, careful engineering and a strong focus on speed, stability and accessibility.",
    visual: "develop",
    points: [
      { title: "Modern frontend", text: "Built with current, well-supported tools such as Next.js, React and Tailwind CSS." },
      { title: "Responsive implementation", text: "Pixel-careful layouts that adapt gracefully to every screen size." },
      { title: "Component architecture", text: "Reusable, organised building blocks that make future changes simpler." },
      { title: "Performance optimisation", text: "Optimised images, lean scripts and efficient fonts for quick loading." },
      { title: "Cross-browser care", text: "Tested on current versions of major browsers and devices." },
      { title: "Basic SEO", text: "Semantic markup, metadata, sitemap and social previews set up properly." },
      { title: "Accessibility", text: "Keyboard support, labels, contrast and reduced-motion considered throughout." },
    ],
  },
  {
    slug: "landing-pages",
    index: "03",
    title: "Landing Pages",
    intro:
      "A landing page has one job. We design narrative-driven pages that make your offer clear and give visitors an obvious next step.",
    visual: "landing",
    points: [
      { title: "Campaign-focused", text: "Designed around a single offer, audience and outcome." },
      { title: "Conversion layouts", text: "Structured to answer objections in the order visitors raise them." },
      { title: "Clear CTAs", text: "Primary actions that are visible, repeated sensibly and easy to complete." },
      { title: "Storytelling", text: "Product or service benefits presented as a story, not a feature dump." },
      { title: "Lead generation", text: "Enquiry, signup or booking sections that keep friction low." },
    ],
  },
  {
    slug: "business-websites",
    index: "04",
    title: "Business Websites",
    intro:
      "Your website is often the first place people check before trusting you. We build sites that present your business clearly and professionally.",
    visual: "business",
    points: [
      { title: "Company websites", text: "Clear positioning, team, services and contact for established businesses." },
      { title: "Service websites", text: "Service pages that explain what you do, who it is for and how to start." },
      { title: "Portfolio websites", text: "Showcases that let your work speak, beautifully and quickly." },
      { title: "Personal brands", text: "Websites for consultants, creators and professionals who are the brand." },
      { title: "Small businesses", text: "Practical, affordable websites that help local businesses get found and contacted." },
    ],
  },
  {
    slug: "website-revamp",
    index: "05",
    title: "Website Revamp",
    intro:
      "If your current site feels dated, slow or hard to use, we redesign it around what your business needs today — keeping what works and fixing what does not.",
    visual: "revamp",
    points: [
      { title: "Redesign outdated sites", text: "A fresh visual direction that reflects where your business is now." },
      { title: "Improved navigation", text: "Simplified structure so visitors find what they need quickly." },
      { title: "Visual redesign", text: "Modern typography, spacing and imagery for a more premium feel." },
      { title: "Mobile optimisation", text: "Layouts rebuilt for phones rather than squeezed onto them." },
      { title: "Performance", text: "Lighter pages and better loading for a smoother experience." },
      { title: "Better presentation", text: "Your services explained more clearly and persuasively." },
    ],
  },
  {
    slug: "consultation",
    index: "06",
    title: "Consultation",
    intro:
      "Not sure where to start? Sit down with us in person or on a call. We review what you have, understand where you want to go and give you a clear, honest plan — whether or not you build with us.",
    visual: "consult",
    points: [
      { title: "Offline consultation", text: "Meet us in person for a focused, face-to-face planning session." },
      { title: "Online consultation", text: "A video call at a time that suits you, wherever you are." },
      { title: "Website audit", text: "An honest review of your current site's design, speed, SEO and mobile experience." },
      { title: "Project planning", text: "Pages, features, timeline and budget mapped into a clear written plan." },
      { title: "Domain & email guidance", text: "Choosing the right name, buying it safely and setting up business email." },
      { title: "Tools & integrations", text: "Which third-party tools (bookings, forms, WhatsApp) work best alongside your static site." },
    ],
    note: "Consultation fees, if any, are confirmed before the session and adjusted against your project if you go ahead with us.",
  },
];

export const offer = {
  included: [
    "A custom design made for your brand",
    "Around five core pages, planned with you",
    "Layouts for mobile, tablet and desktop",
    "Enquiry form that reaches your inbox",
    "Basic on-page SEO setup",
    "Smooth, lightweight animation",
    "Setup help for your domain, hosting and business email, if needed",
    "Social links and share previews",
    "Launch on your own domain",
  ],
  notIncluded: [
    "Domain name and yearly renewal, for example from GoDaddy",
    "Hosting and business email plans",
    "Third-party subscriptions, such as booking, chat or WhatsApp tools",
    "Paid fonts, plugins and stock assets",
  ],
  noBackend:
    "We build static websites — fast, secure, affordable to host and easy to maintain. We don't build online stores, carts or payment checkouts, user logins, databases, admin dashboards or custom backends. Where a site needs something like bookings, forms or chat, we connect trusted third-party tools to your static site.",
  /** How a quote happens */
  quote: [
    { title: "Tell us the idea", text: "A few lines are enough." },
    { title: "We plan it together", text: "One short conversation about pages, features and dates." },
    { title: "You get a written quote", text: "One document with the scope, the timeline and the cost. Nothing starts until you agree." },
  ],
  /** Every stage of a project, in order */
  stages: [
    {
      id: "consult",
      label: "Discovery and consultation",
      details: ["Kick-off call to understand your business and goals", "Sitemap and page plan", "Written scope and timeline"],
    },
    {
      id: "domain",
      label: "Domain guidance",
      provider: "GoDaddy",
      details: [
        "Help choosing a short, brandable name and the right extension (.com / .in)",
        "Step-by-step walkthrough to buy it in your own name",
        "Which add-ons you can safely skip",
        "Secure access setup so we can connect it without your password",
      ],
    },
    {
      id: "design",
      label: "Design",
      details: ["Layout and content hierarchy for each page", "Visual design matched to your brand", "Mobile, tablet and desktop layouts"],
    },
    {
      id: "build",
      label: "Development",
      details: ["Fast, modern frontend build", "Enquiry form and social links", "Lightweight animation", "Testing across browsers and devices"],
    },
    {
      id: "email",
      label: "Business email setup",
      details: ["Professional address on your domain (e.g. hello@yourbrand.com)", "DNS records configured (MX, SPF, DKIM) for reliable delivery", "Mailbox handed over with login guidance for phone and desktop"],
    },
    {
      id: "seo",
      label: "Basic SEO",
      details: ["Page titles, descriptions and social previews", "Sitemap and robots", "Google Search Console submission"],
    },
    {
      id: "launch",
      label: "Launch and handover",
      details: ["Deployment to your hosting", "Domain connection and SSL check", "Final review and handover"],
    },
  ],
  thirdParty: [
    { label: "Domain name", note: "Bought from a registrar such as GoDaddy and renewed yearly, in your own name." },
    { label: "Email mailbox plan", note: "Only if you choose a paid mailbox provider." },
    { label: "Hosting", note: "Many small sites run on free or low-cost hosting. We advise on the best fit." },
    { label: "Third-party subscriptions", note: "Booking, chat, form or WhatsApp tools, only if your site uses them." },
  ],
  domainGuide: [
    { title: "Search your name", text: "Go to godaddy.com and search for the name you want. Try a couple of variations." },
    { title: "Pick the extension", text: "Choose .com for global reach or .in for an Indian audience. Avoid hyphens and numbers." },
    { title: "Skip the extras", text: "You usually don't need extra add-ons offered at checkout. We'll tell you exactly which ones to skip." },
    { title: "Buy in your name", text: "Create the account with your own email and pay. The domain is always registered to you." },
    { title: "Share access safely", text: "Use GoDaddy's delegate access to invite us. Never share your password." },
  ],
} as const;

export const collaboration = [
  {
    step: "01",
    title: "Initial Conversation",
    text: "You tell us about the project — in person or online, offline consultation is available. No jargon required, just your goals in your own words.",
    items: ["Your business", "Your website goals", "Your audience", "Desired functionality", "Visual preferences"],
  },
  {
    step: "02",
    title: "Project Planning",
    text: "Together we turn ideas into a clear, written plan so expectations are aligned from day one.",
    items: ["Scope", "Pages", "Features", "Timeline", "Budget", "Content requirements"],
  },
  {
    step: "03",
    title: "Design Direction",
    text: "We establish how the website will look, feel and read before investing in full build-out.",
    items: ["Layout", "Visual direction", "Typography", "Colours", "Content structure"],
  },
  {
    step: "04",
    title: "Design & Development",
    text: "We design and build the website, keeping you informed and sharing progress at agreed milestones.",
    items: ["Page design", "Responsive build", "Milestone previews", "Ongoing communication"],
  },
  {
    step: "05",
    title: "Review",
    text: "You review the website. We collect structured feedback and work through revisions within the agreed scope.",
    items: ["Staging preview", "Consolidated feedback", "Scoped revisions"],
  },
  {
    step: "06",
    title: "Launch",
    text: "We help prepare the website for deployment and make sure it is ready for real visitors.",
    items: ["Deployment", "Domain connection assistance", "Basic SEO checks", "Responsive testing", "Final review"],
  },
  {
    step: "07",
    title: "Handover",
    text: "We deliver the completed website and relevant project details according to the agreed arrangement.",
    items: ["Site access", "Project files as agreed", "Usage guidance"],
  },
];

export const faqs = [
  {
    q: "Can we meet in person?",
    a: "Yes — offline consultation is available. We're happy to meet in person for the kick-off and key reviews, or work entirely online if that suits you better.",
  },
  {
    q: "How much does a website cost?",
    a: "It depends on scope — number of pages, features, content and integrations. After our first conversation we share a clear, written quote. Pages or features you add later are quoted separately.",
  },
  {
    q: "Are the domain, hosting and subscriptions included in the price?",
    a: "Our help with setting them up is included if you need it. The costs themselves are paid separately: your domain name (for example from GoDaddy), hosting, a paid mailbox, and subscriptions for tools such as booking or chat. You pay the provider's own price, and we tell you about each of these costs before you commit.",
  },
  {
    q: "How do I get a quote?",
    a: "Send us a few lines about your project. After one short conversation you get a written document with the scope, timeline and cost. Nothing starts until you agree.",
  },
  {
    q: "How long does a website take?",
    a: "Timelines depend on scope and how quickly content and feedback are available. A focused starter website typically takes a few weeks. We confirm an estimated timeline during planning.",
  },
  {
    q: "Do you work with businesses outside India?",
    a: "Yes. We work remotely and are happy to collaborate with clients in other countries. Pricing and payment arrangements are discussed during planning.",
  },
  {
    q: "Can I request a custom website?",
    a: "Absolutely — custom design is what we do. Every project is designed around your brand, audience and goals.",
  },
  {
    q: "Can you redesign an existing website?",
    a: "Yes. Website revamps are one of our core services. We review what works, what doesn't and rebuild with a clearer structure and modern design.",
  },
  {
    q: "Will my website work on mobile?",
    a: "Yes. Every website we build is responsive and tested across phones, tablets and desktops.",
  },
  {
    q: "Do you provide backend services?",
    a: "No. We focus on design and frontend development — we don't build or maintain backends such as custom servers, databases, user logins, admin dashboards or APIs. If your project needs that, we can recommend trusted third-party tools and build the frontend around them.",
  },
  {
    q: "Do you provide hosting?",
    a: "You buy hosting directly from a provider, in your own name. We recommend one that suits your site and handle the deployment for you.",
  },
  {
    q: "Do you provide maintenance?",
    a: "For 30 days after launch we fix defects in our own work at no cost. After that, changes and maintenance are handled per request or under a monthly plan, whichever suits you.",
  },
  {
    q: "Can I update the website later?",
    a: "Yes. Depending on how the site is built, you can make content updates yourself or ask us to help. We discuss this during planning so the setup suits you.",
  },
  {
    q: "What happens after I contact you?",
    a: "We read your enquiry, reply to arrange a short conversation, then share a proposed scope, timeline and quote. Nothing begins until you're happy with the plan.",
  },
];
