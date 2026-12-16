/**
 * Tevanza Client Terms of Service, 14 December 2026, sections 1 to 21 word for word.
 * This is a legal text: take changes from the signed-off document, don't reword it here.
 */
export type ClauseBlock = { text: string } | { list: string[] } | { rows: string[][] };
export type Clause = { number?: string; lead?: string; blocks: ClauseBlock[] };
export type TermsSection = { number: number; title: string; clauses: Clause[] };

export const clientTerms: TermsSection[] = [
  {
    number: 1,
    title: "The agreement",
    clauses: [
      {
        number: "1.1",
        lead: "Parts of the agreement.",
        blocks: [
          {
            text: 'The written Proposal (or quotation) for a project and these Terms together form the agreement (the "Agreement"). If the two conflict, the Proposal applies to price, scope and timeline; these Terms apply to everything else.',
          },
        ],
      },
      {
        number: "1.2",
        lead: "Acceptance.",
        blocks: [
          {
            text: "These Terms are shared with every Proposal and published on Tevanza's website. The Client accepts the Agreement by any one of: signing the Proposal, confirming acceptance by email or message, paying the advance, or asking Tevanza to start work. No separate signature is needed. Acceptance by electronic means or by conduct is legally valid and binding.",
          },
        ],
      },
      {
        number: "1.3",
        lead: "Who we are.",
        blocks: [
          {
            text: '"Tevanza", "we" and "us" refer to Tevanza, a freelance web design and development practice based in Bengaluru, Karnataka, operated by Pratik Prashant Gaonkar. "Client" and "you" refer to the person or business named in the Proposal.',
          },
        ],
      },
    ],
  },
  {
    number: 2,
    title: "Scope of work",
    clauses: [
      {
        number: "2.1",
        blocks: [
          {
            text: "The work covered (pages, features, integrations, platforms and timeline) is limited to what is listed in the Proposal.",
          },
        ],
      },
      {
        number: "2.2",
        blocks: [
          {
            text: "Anything not listed in the Proposal is outside the scope and is treated as a change request under Section 5.",
          },
        ],
      },
      {
        number: "2.3",
        blocks: [
          {
            text: "Timelines in the Proposal are estimates. They depend on the Client providing content, feedback and payments on time (Section 4).",
          },
        ],
      },
    ],
  },
  {
    number: 3,
    title: "Fees, payment and taxes",
    clauses: [
      {
        number: "3.1",
        lead: "Payment schedule.",
        blocks: [
          {
            text: "Unless the Proposal states otherwise:",
          },
          {
            rows: [
              ["Stage", "Amount", "When"],
              ["Advance", "50% of project fee", "Before work starts"],
              ["Balance", "50% of project fee", "Before the website goes live"],
            ],
          },
          {
            text: "For projects above ₹1,00,000, Tevanza may use a milestone schedule of 40% / 30% / 30%, as stated in the Proposal.",
          },
        ],
      },
      {
        number: "3.2",
        lead: "Invoices",
        blocks: [
          {
            text: "are payable within 7 days of issue.",
          },
        ],
      },
      {
        number: "3.3",
        lead: "Late payment.",
        blocks: [
          {
            text: "If an invoice is unpaid after its due date:",
          },
          {
            list: [
              "Tevanza may pause all work until it is paid, and the timeline extends by the paused period.",
              "Overdue amounts carry interest at 18% per year, calculated from the due date until payment.",
              "If payments are repeatedly late, Tevanza may require full payment in advance for any further work.",
            ],
          },
        ],
      },
      {
        number: "3.4",
        lead: "No launch before full payment.",
        blocks: [
          {
            text: "The website is launched, and source files, admin access and credentials are handed over, only after all invoices are fully paid.",
          },
        ],
      },
      {
        number: "3.5",
        lead: "Not included in the project fee",
        blocks: [
          {
            text: "(the Client pays for these separately. The Client either buys them directly from the provider, or pays Tevanza the actual cost in advance):",
          },
          {
            list: [
              "domain name purchase and yearly renewal, for example from GoDaddy;",
              "hosting, servers, business email and mailbox plans;",
              "third-party subscriptions, such as booking, chat, form, SMS or WhatsApp tools, whether monthly or yearly;",
              "paid plugins, themes, fonts, stock images, APIs and payment gateways;",
              "any other third-party product or service the website needs.",
            ],
          },
          {
            text: "If the Client needs it, help with buying and setting up these services for the website, such as choosing a domain, connecting it, and setting up hosting and business email, is included in the project fee. Only the provider's own charges are paid separately.",
          },
          {
            text: "Each provider sets its own prices, renewal dates and terms, and may change them. Tevanza tells the Client about any paid service before it is used, and buys nothing for the Client without written approval. Work outside the agreed scope is also charged separately (Section 5.3).",
          },
        ],
      },
      {
        number: "3.6",
        lead: "Taxes.",
        blocks: [
          {
            text: "Tevanza is not currently registered for GST, so no GST is charged on its invoices. If Tevanza registers for GST, all fees become exclusive of GST, and GST at the applicable rate (currently 18% for IT design and development services) is added to invoices issued after registration.",
          },
        ],
      },
      {
        number: "3.7",
        lead: "Discounts",
        blocks: [
          {
            text: "(footer credit and referral, Sections 10–11) apply only to the project fee, not to taxes or third-party costs, and cannot be combined beyond a total of 30% on any invoice.",
          },
        ],
      },
    ],
  },
  {
    number: 4,
    title: "Client responsibilities and delays",
    clauses: [
      {
        number: "4.1",
        blocks: [
          {
            text: "The Client will provide all content (text, images, logo, product details, logins and approvals) within 7 days of Tevanza's request, and will name one person to give feedback and approvals.",
          },
        ],
      },
      {
        number: "4.2",
        blocks: [
          {
            text: "The Client confirms it owns, or has permission to use, all content it provides.",
          },
        ],
      },
      {
        number: "4.3",
        blocks: [
          {
            text: "Delays by the Client in content, feedback or payment extend the timeline by at least the same period. Tevanza is not responsible for delays caused by the Client.",
          },
        ],
      },
      {
        number: "4.4",
        lead: "Inactive projects.",
        blocks: [
          {
            text: "If the Client does not respond for 30 days, the project is paused. Restarting it may require a re-scheduling fee and a new timeline. If the Client does not respond for 60 days, the project is treated as cancelled by the Client, and Section 13 applies.",
          },
        ],
      },
    ],
  },
  {
    number: 5,
    title: "Revisions and change requests",
    clauses: [
      {
        number: "5.1",
        lead: "Included revisions.",
        blocks: [
          {
            text: "Each project includes 2 rounds of revisions. Feedback for each round must be sent together, in one message, within 7 days of Tevanza sharing the work.",
          },
        ],
      },
      {
        number: "5.2",
        lead: "Deemed approval.",
        blocks: [
          {
            text: "If no feedback is received within 7 days, that stage is treated as approved and work moves forward.",
          },
        ],
      },
      {
        number: "5.3",
        lead: "Change requests.",
        blocks: [
          {
            text: "The following are billed separately, starting from ₹1,500 depending on scope:",
          },
          {
            list: [
              "changes beyond the included revision rounds;",
              "changes requested after a stage is approved;",
              "new pages, features or content not in the Proposal;",
              "redesign of work that was already approved.",
            ],
          },
          {
            text: "Tevanza shares a written quote and revised timeline for every change request, and starts only after the Client approves it.",
          },
        ],
      },
    ],
  },
  {
    number: 6,
    title: "Delivery and acceptance",
    clauses: [
      {
        number: "6.1",
        blocks: [
          {
            text: "Before launch, Tevanza shares the completed website for testing. The Client has 7 days to report any defects in writing.",
          },
        ],
      },
      {
        number: "6.2",
        blocks: [
          {
            text: "Tevanza fixes reported defects that fall within the agreed scope at no extra cost.",
          },
        ],
      },
      {
        number: "6.3",
        blocks: [
          {
            text: "The website is treated as accepted when the Client approves it in writing, when 7 days pass without written defects, or when the website goes live, whichever happens first.",
          },
        ],
      },
    ],
  },
  {
    number: 7,
    title: "Support and maintenance",
    clauses: [
      {
        number: "7.1",
        lead: "Free bug-fix period.",
        blocks: [
          {
            text: "For 30 days after launch, Tevanza fixes defects in its own work at no cost. This covers things that do not work as agreed; it does not cover new features, content updates or design changes.",
          },
        ],
      },
      {
        number: "7.2",
        lead: "After 30 days.",
        blocks: [
          {
            text: "Changes and maintenance are billed per request, starting from ₹1,500, or under a monthly maintenance plan if the Client chooses one.",
          },
        ],
      },
      {
        number: "7.3",
        lead: "Tevanza as your maintenance partner.",
        blocks: [
          {
            text: "Because Tevanza built the website and knows its code, all changes and maintenance should be carried out by Tevanza. This is how we can guarantee the website keeps working as designed.",
          },
        ],
      },
      {
        number: "7.4",
        lead: "Support hours.",
        blocks: [
          {
            text: "Monday to Saturday, 10:00 AM to 7:00 PM IST, excluding public holidays. We respond to every request within 6 to 12 working hours. Response time is the time to acknowledge and plan a request, not to complete it.",
          },
        ],
      },
    ],
  },
  {
    number: 8,
    title: "Third-party modifications",
    clauses: [
      {
        number: "8.1",
        blocks: [
          {
            text: "If anyone other than Tevanza modifies the website's code, design, plugins, server or hosting configuration after launch, Tevanza's warranty and support for the website end, from the date of that modification.",
          },
        ],
      },
      {
        number: "8.2",
        blocks: [
          {
            text: "Tevanza is not responsible for any errors, downtime, security issues or data loss that follow such modifications.",
          },
        ],
      },
      {
        number: "8.3",
        blocks: [
          {
            text: "Tevanza may decline to work on a website modified by a third party.",
          },
        ],
      },
      {
        number: "8.4",
        blocks: [
          {
            text: "If Tevanza agrees to restore such a website, it first carries out a paid assessment (starting from ₹1,500). The restoration is then quoted as new work, which may be up to the full original project fee depending on the damage, because it requires auditing, rebuilding and re-testing work that is no longer in its original condition.",
          },
        ],
      },
    ],
  },
  {
    number: 9,
    title: "Ownership and intellectual property",
    clauses: [
      {
        number: "9.1",
        lead: "Before full payment.",
        blocks: [
          {
            text: "All designs, code, files and other work created by Tevanza remain the property of Tevanza until every invoice for the project is paid in full. Until then, the Client has no right to use, copy or publish the work.",
          },
        ],
      },
      {
        number: "9.2",
        lead: "Transfer on full payment.",
        blocks: [
          {
            text: "On full payment, Tevanza assigns to the Client the copyright in the final website designs, code and content created specifically for the Client's project. The assignment is worldwide and perpetual. On request, Tevanza signs a separate written assignment confirming this.",
          },
        ],
      },
      {
        number: "9.3",
        lead: "What Tevanza keeps.",
        blocks: [
          {
            text: "Tevanza keeps ownership of its pre-existing tools, code libraries, frameworks, templates and reusable components. The Client receives a perpetual, non-exclusive licence to use them as part of its website.",
          },
        ],
      },
      {
        number: "9.4",
        lead: "Third-party and open-source items",
        blocks: [
          {
            text: "(plugins, themes, fonts, libraries, stock images) are licensed to the Client under their own licence terms, not owned by Tevanza or transferred by it.",
          },
        ],
      },
      {
        number: "9.5",
        lead: "Design source files",
        blocks: [
          {
            text: "(for example Figma or Photoshop files) are not included unless listed in the Proposal.",
          },
        ],
      },
    ],
  },
  {
    number: 10,
    title: "Portfolio and footer credit",
    clauses: [
      {
        number: "10.1",
        lead: "Portfolio.",
        blocks: [
          {
            text: "Tevanza may show the completed website, its name and screenshots in its portfolio, website and social media, unless the Client asks in writing before the project starts to keep it confidential.",
          },
        ],
      },
      {
        number: "10.2",
        lead: "Footer credit discount.",
        blocks: [
          {
            text: 'If the Client allows a "Designed & Developed by Tevanza" credit with a link in the website footer, the Client receives 5% off the project fee.',
          },
        ],
      },
      {
        number: "10.3",
        blocks: [
          {
            text: "The credit must remain for at least 12 months after launch. If it is removed earlier, the discount amount becomes payable and is invoiced to the Client.",
          },
        ],
      },
    ],
  },
  {
    number: 11,
    title: "Referral programme",
    clauses: [
      {
        number: "11.1",
        blocks: [
          {
            text: "When a Client refers a new client to Tevanza, the referring Client earns a 10% discount for each successful referral.",
          },
        ],
      },
      {
        number: "11.2",
        blocks: [
          {
            text: "A referral is successful once the referred client accepts a Proposal and pays its advance.",
          },
        ],
      },
      {
        number: "11.3",
        blocks: [
          {
            text: "The discount applies to the referring Client's next Tevanza invoice for a new project, changes or maintenance. Unused discounts carry forward.",
          },
        ],
      },
      {
        number: "11.4",
        blocks: [
          {
            text: "Referral discounts have no cash value, cannot be transferred, and are subject to the 30% combined limit in Section 3.7. Tevanza may change or end the programme for future referrals by notice.",
          },
        ],
      },
    ],
  },
  {
    number: 12,
    title: "Hosting and domain",
    clauses: [
      {
        number: "12.1",
        blocks: [
          {
            text: "The domain and hosting are registered in the Client's name, so the Client always stays in control of them.",
          },
        ],
      },
      {
        number: "12.2",
        blocks: [
          {
            text: "Hosting and domain charges are billed separately and are not part of the project fee (Section 3.5).",
          },
        ],
      },
      {
        number: "12.3",
        blocks: [
          {
            text: "The Client is responsible for renewing them on time. Tevanza is not responsible for downtime, data loss or loss of the domain caused by a missed renewal or by the hosting provider.",
          },
        ],
      },
    ],
  },
  {
    number: 13,
    title: "Cancellation, termination and refunds",
    clauses: [
      {
        number: "13.1",
        lead: "The advance.",
        blocks: [
          {
            text: "The advance secures the Client's slot in Tevanza's schedule and covers discovery, planning, design and the resources Tevanza commits to the project. Once work has started, the advance is non-refundable.",
          },
        ],
      },
      {
        number: "13.2",
        lead: "Cancellation by the Client.",
        blocks: [
          {
            text: "The Client may cancel by written notice. The Client then pays for all work done up to the date of cancellation, valued in proportion to the project fee, plus any third-party costs already incurred. The advance is adjusted against this amount; any balance due is payable within 7 days.",
          },
        ],
      },
      {
        number: "13.3",
        lead: "Termination by Tevanza.",
        blocks: [
          {
            text: "Tevanza may end the Agreement by 7 days' written notice if the Client:",
          },
          {
            list: [
              "does not pay an invoice within 15 days of its due date;",
              "is inactive for 60 days (Section 4.4);",
              "asks for illegal, harmful or infringing content; or",
              "behaves abusively towards Tevanza's team.",
            ],
          },
          {
            text: "In that case, the Client pays for all work done up to the termination date.",
          },
        ],
      },
      {
        number: "13.4",
        lead: "After cancellation or termination,",
        blocks: [
          {
            text: "ownership of the work stays with Tevanza until all amounts due are paid (Section 9.1). Sections 9, 13, 15, 16, 17, 19 and 20 continue to apply.",
          },
        ],
      },
    ],
  },
  {
    number: 14,
    title: "Warranty and disclaimers",
    clauses: [
      {
        number: "14.1",
        blocks: [
          {
            text: "Tevanza will perform all work with professional skill and care, and the website will work as described in the Proposal at the time of launch.",
          },
        ],
      },
      {
        number: "14.2",
        blocks: [
          {
            text: "The website is tested on the latest versions of major browsers (Chrome, Safari, Edge, Firefox) and on common mobile and desktop screen sizes at the time of launch.",
          },
        ],
      },
      {
        number: "14.3",
        blocks: [
          {
            text: "Tevanza does not guarantee search engine rankings, traffic, leads, sales or uninterrupted availability, because these depend on factors outside its control.",
          },
        ],
      },
    ],
  },
  {
    number: 15,
    title: "Limitation of liability",
    clauses: [
      {
        number: "15.1",
        blocks: [
          {
            text: "Tevanza's total liability under or in connection with the Agreement is limited to the fees actually paid by the Client for the project concerned.",
          },
        ],
      },
      {
        number: "15.2",
        blocks: [
          {
            text: "Tevanza is not liable for indirect or consequential losses, including loss of profit, revenue, business, data or goodwill.",
          },
        ],
      },
      {
        number: "15.3",
        blocks: [
          {
            text: "Tevanza is not liable for loss or damage caused by:",
          },
          {
            list: [
              "weak, shared or leaked passwords, or access through the Client's accounts;",
              "downtime or failure of hosting providers, domain registrars or other third-party services;",
              "third-party modifications (Section 8);",
              "content, images or information supplied by the Client.",
            ],
          },
        ],
      },
    ],
  },
  {
    number: 16,
    title: "Indemnity",
    clauses: [
      {
        blocks: [
          {
            text: "The Client will compensate Tevanza for any claim, loss or legal cost arising from:",
          },
          {
            list: [
              "content, trademarks or images supplied by the Client that infringe someone else's rights;",
              "the Client's unlawful use of the website; or",
              "the Client's breach of the Agreement or of data-protection law.",
            ],
          },
        ],
      },
    ],
  },
  {
    number: 17,
    title: "Confidentiality and data protection",
    clauses: [
      {
        number: "17.1",
        lead: "Confidentiality.",
        blocks: [
          {
            text: "Each party keeps the other's business information, pricing and login credentials confidential, during the project and after it ends, and uses them only for the project.",
          },
        ],
      },
      {
        number: "17.2",
        lead: "Roles under the DPDP Act.",
        blocks: [
          {
            text: "For personal data collected through the Client's website (for example contact forms, customer accounts or orders), the Client is the Data Fiduciary under the Digital Personal Data Protection Act, 2023, and Tevanza acts as its Data Processor. Tevanza processes such data only on the Client's instructions and for the project.",
          },
        ],
      },
      {
        number: "17.3",
        lead: "Safeguards.",
        blocks: [
          {
            text: "Tevanza takes reasonable security measures to protect personal data it handles, and informs the Client without delay if it becomes aware of a breach affecting that data.",
          },
        ],
      },
      {
        number: "17.4",
        lead: "Client's duties.",
        blocks: [
          {
            text: "The Client is responsible for its website's privacy policy, consent notices and lawful use of personal data. Tevanza can draft these as additional work, but they should be reviewed by the Client's own legal adviser.",
          },
        ],
      },
      {
        number: "17.5",
        lead: "Credentials.",
        blocks: [
          {
            text: "After handover, the Client should change all passwords shared with Tevanza.",
          },
        ],
      },
    ],
  },
  {
    number: 18,
    title: "Force majeure",
    clauses: [
      {
        blocks: [
          {
            text: "Neither party is responsible for delay or failure caused by events beyond its reasonable control, such as natural disasters, epidemics, war, government action, power or internet outages, or failures of third-party service providers. Timelines extend for the duration of the event. Payment obligations for work already done are not affected.",
          },
        ],
      },
    ],
  },
  {
    number: 19,
    title: "Dispute resolution",
    clauses: [
      {
        number: "19.1",
        lead: "Discussion first.",
        blocks: [
          {
            text: "The parties will first try to resolve any dispute through good-faith discussion within 15 days of written notice.",
          },
        ],
      },
      {
        number: "19.2",
        lead: "Arbitration.",
        blocks: [
          {
            text: "If the dispute is not resolved, it will be settled by arbitration under the Arbitration and Conciliation Act, 1996, by a sole arbitrator appointed by mutual agreement of both parties (or, failing agreement, as provided in that Act). The seat and venue of arbitration will be Bengaluru, and the language English.",
          },
        ],
      },
      {
        number: "19.3",
        blocks: [
          {
            text: "While a dispute is being resolved, the Client must continue to pay all amounts that are not in dispute on time.",
          },
        ],
      },
    ],
  },
  {
    number: 20,
    title: "Governing law and jurisdiction",
    clauses: [
      {
        blocks: [
          {
            text: "The Agreement is governed by the laws of India. Subject to Section 19, the courts at Bengaluru, Karnataka have exclusive jurisdiction.",
          },
        ],
      },
    ],
  },
  {
    number: 21,
    title: "General",
    clauses: [
      {
        number: "21.1",
        lead: "Entire agreement.",
        blocks: [
          {
            text: "The Proposal and these Terms are the entire agreement between the parties for the project. Changes are valid only if agreed in writing, including by email.",
          },
        ],
      },
      {
        number: "21.2",
        lead: "Notices and communication.",
        blocks: [
          {
            text: "Official communication is by email. Notices to Tevanza must be sent to tevanza@zohomail.in.",
          },
        ],
      },
      {
        number: "21.3",
        lead: "Independent parties.",
        blocks: [
          {
            text: "Tevanza works as an independent service provider, not as the Client's employee or agent.",
          },
        ],
      },
      {
        number: "21.4",
        lead: "Severability.",
        blocks: [
          {
            text: "If any part of these Terms is found invalid, the rest remains in force.",
          },
        ],
      },
      {
        number: "21.5",
        lead: "Updates.",
        blocks: [
          {
            text: "Tevanza may update these Terms from time to time. The version in force when a Proposal is accepted applies to that project.",
          },
        ],
      },
    ],
  },
];
