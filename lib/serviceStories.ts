import { stages } from "./content";

type Story = {
  id: string;
  title: string;
  summary: string;
  visual: string;
  steps: [string, string][];
  delivery: string;
  timing: string;
  faq: [string, string][];
  /** One line under the title in the list */
  kicker: string;
  /** The deliverables, as a checklist */
  deliverables: string[];
  /** Tools and outputs, as tags */
  tools: string[];
  /** Short timing label */
  duration: string;
  /** Where to read more */
  more: { label: string; href: string };
};

export const stories: Story[] = [
  {
    id: "design",
    kicker: "Research, wireframes and a visual system",
    deliverables: ["Page map and content order", "Wireframes for key pages", "Responsive UI for phone, tablet and desktop", "Type, colour and spacing rules"],
    tools: ["Figma", "User research", "Design system", "Accessible contrast"],
    duration: "Agreed after discovery",
    more: { label: "Website Design", href: "/services/#website-design" },
    title: "Website Design",
    summary: "For a trekking company, the first design decision is what a traveller needs to know before booking.",
    visual: "A wireframe becomes a mountain travel website with a sunrise illustration, a route finder and a booking button.",
    steps: [
      ["Research", "We study the audience and nearby competitors. Here, travellers want to compare routes, dates and difficulty."],
      ["Wireframe", "We map the path from the hero to a trip detail page and place the next action within reach."],
      ["Brand & UI", "We build the visual identity into the interface, pairing typography and colour with a clear hierarchy."],
      ["Responsive", "We check type, spacing and touch targets at phone, tablet and desktop widths."],
    ],
    delivery: "A page map, wireframes, responsive UI layouts and a set of reusable type, colour and spacing rules.",
    timing: "Design starts after discovery. We agree on the first review date once we know how many distinct layouts you need.",
    faq: [
      ["Can you work with our existing branding?", "Yes. We use your logo, fonts and brand guidelines, then adapt them for digital layouts and accessible colour contrast."],
      ["What can we review before development?", "You can check the content order, navigation and key layouts before we build them. We collect feedback in agreed rounds."],
    ],
  },
  {
    id: "development",
    kicker: "Next.js, React and tested integrations",
    deliverables: ["Responsive React components", "Next.js routes and page structure", "Agreed booking or enquiry integrations", "Tested preview link for review"],
    tools: ["Next.js", "React", "Tailwind", "Keyboard & screen-reader checks"],
    duration: "Milestones by page complexity",
    more: { label: "Website Development", href: "/services/#website-development" },
    title: "Website Development",
    summary: "A trip card appears across the site. One React component keeps its details and behaviour consistent wherever it appears.",
    visual: "Lines of React code assemble a working trip card. A route connects it to a booking tool.",
    steps: [
      ["Architecture", "We organise Next.js routes and separate shared components from page-specific content."],
      ["Components", "We turn the design into responsive React components with keyboard and touch interactions."],
      ["Integrations", "We connect the agreed booking or enquiry tool and handle loading, success and error states."],
      ["Validation", "We test the full visitor journey across browsers, including slower connections and keyboard navigation."],
    ],
    delivery: "A working frontend, reusable components, agreed integrations and a tested preview for review.",
    timing: "Development follows layout approval. We schedule milestones around page complexity and access to third-party tools.",
    faq: [
      ["Can the site connect to our current booking system?", "We check its embed or API options during planning. We confirm access requirements and subscription costs before quoting."],
      ["Will it work without a mouse?", "We check focus order, keyboard controls, form labels and error messages as part of the build."],
    ],
  },
  {
    id: "landing",
    kicker: "One clear offer, one clear action",
    deliverables: ["Offer and call-to-action plan", "Trust section with real proof", "Mobile-first layout", "Working enquiry route and confirmation"],
    tools: ["Conversion copy", "Responsive layout", "Enquiry forms", "Analytics events"],
    duration: "Set by copy and page count",
    more: { label: "Landing & Business Pages", href: "/services/#landing-pages" },
    title: "Business & Landing Pages",
    summary: "A campaign page takes a visitor from a single promise to a clear action. A business site adds room to explore the company behind it.",
    visual: "The same offer appears on a desktop browser and phone. A visitor selects a trip and reaches the enquiry confirmation.",
    steps: [
      ["Offer", "We define the audience, the offer and the one action the page should encourage."],
      ["Trust", "We place relevant trip facts, real proof and answers close to the decision."],
      ["Mobile layout", "We bring the same message and action onto a smaller screen without hiding essential details."],
      ["Enquiry", "We connect and test the enquiry path, including the confirmation the visitor sees after submitting."],
    ],
    delivery: "A focused landing page or agreed business pages, responsive layouts, calls to action and a working enquiry route.",
    timing: "We confirm a launch date once the copy, offer and page count are known. Tell us about campaign deadlines at the first call.",
    faq: [
      ["Which format suits my business?", "Choose a landing page for one campaign or offer. Choose a business website when visitors need to compare services, see your work or learn about the team."],
      ["Can we measure enquiries?", "Yes, if tracking is in scope. We agree on the conversion event and analytics tool, then check that the event fires correctly."],
    ],
  },
  {
    id: "apps",
    kicker: "Dashboards and portals built around tasks",
    deliverables: ["User roles and task flows", "Navigation and key-number layout", "Charts, filters and lists on your data", "Empty, error and small-screen states"],
    tools: ["React", "Data views", "Third-party services", "Frontend only"],
    duration: "Estimated per workflow",
    more: { label: "All services", href: "/services/" },
    title: "Custom Web Applications",
    summary: "A trip operator needs to see bookings, compare departures and spot requests waiting for a reply. We design the interface around those tasks.",
    visual: "A trip dashboard assembles from navigation, booking totals, a weekly chart and a list of departures.",
    steps: [
      ["User flows", "We identify the roles, decisions and repeated tasks the dashboard or portal needs to support."],
      ["Interface", "We build the navigation and arrange key numbers so people can scan them quickly."],
      ["Data views", "We connect charts, filters and lists to your existing service or an agreed third-party tool."],
      ["Edge cases", "We check empty results, unavailable data and small screens so users always know what to do next."],
    ],
    delivery: "Tailored frontend screens, reusable controls and agreed connections to the tools your team uses.",
    timing: "We estimate each workflow after reviewing your data sources. Complex portals can be delivered in agreed phases.",
    faq: [
      ["Do you also build custom backends?", "Our scope is frontend design and development. We can work with an existing backend or recommend third-party services for storage and sign-in."],
      ["Can we start with a single dashboard?", "Yes. We can scope the most useful screen first and plan additional views around feedback from the people who use it."],
    ],
  },
  {
    id: "process",
    kicker: "From first call to handover, in six steps",
    deliverables: ["Written scope", "Milestone plan", "Review previews", "Tested website and handover notes"],
    tools: ["Milestones", "Two revision rounds", "Shared previews", "Handover notes"],
    duration: "Typically 3–4 weeks",
    more: { label: "Our approach", href: "/#approach" },
    title: "Our Six-Step Approach",
    summary: "Follow one project from the first conversation to the moment your team takes over.",
    visual: "A six-step production board follows the brief, page plan, design, review comments, quality checks and handover.",
    steps: stages.map(({ body }, i) => [
      ["Discovery", "Planning", "Design & build", "Review", "Testing", "Handover"][i], body,
    ]),
    delivery: "A written scope, milestone plan, review previews, tested website and handover notes.",
    timing: "A typical website takes around 3–4 weeks. We confirm your schedule after discovery, based on scope, content and feedback.",
    faq: [
      ["When do we give feedback?", "We agree checkpoints during planning. The standard terms include two revision rounds, with feedback grouped into one message per round."],
      ["What should we prepare?", "Bring your goals, audience, existing brand assets and any content you have. We identify missing material together in discovery."],
    ],
  },
  {
    id: "delivery",
    kicker: "Launch, domain, HTTPS and 30 days of fixes",
    deliverables: ["Pre-launch review of links and forms", "Deployment to your host or Vercel", "Domain, DNS and HTTPS checks", "Handover documentation"],
    tools: ["Vercel", "Your hosting", "DNS & HTTPS", "30-day defect cover"],
    duration: "After approval and access",
    more: { label: "What's included", href: "/services/#included" },
    title: "Delivery & Support",
    summary: "Already have a domain and hosting plan? We can deploy there. If Vercel costs less for your project, we can deploy on Vercel and connect your custom domain instead.",
    visual: "An approved build travels from preview to hosting. A globe lights up as domain, HTTPS and launch checks complete.",
    steps: [
      ["Preview", "We review the release with you and check links, forms and responsive layouts before launch."],
      ["Deployment", "We deploy to your hosting provider or Vercel, then point your custom domain to the approved release."],
      ["Go live", "We verify DNS, HTTPS and the live enquiry flow on the public site."],
      ["Support", "We share documentation, walk through ownership and explain how to report defects or request changes."],
    ],
    delivery: "A live website, domain and hosting guidance, handover documentation and the support agreed in your proposal.",
    timing: "Launch follows approval and account access. Our standard terms cover defects in our work for 30 days after launch.",
    faq: [
      ["Can Vercel reduce my hosting costs?", "It can, depending on your traffic and the features you need. We compare the total cost with your existing plan. Commercial sites need a paid Vercel plan, and domain renewal is separate."],
      ["Who pays for the domain and hosting?", "You buy them in your name and pay the provider directly. We help you choose a suitable plan and set it up."],
      ["What happens after the first 30 days?", "Further updates and maintenance can be arranged per request or through an agreed plan. New features are quoted separately."],
    ],
  },
];
