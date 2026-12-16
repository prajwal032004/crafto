import { site } from "./config";

/** The client Terms of Service, sections 1 to 21, are in clientTerms.ts. */

/** The Terms & Policy page. Change `updated` whenever the wording below changes. */
export const legal = {
  title: "Terms & Policy",
  headline: "How we work with clients, and how we treat your details.",
  updated: "16 December 2026",
  services: {
    id: "terms",
    title: "Terms of Service",
    intro:
      "These Terms govern every website, design and development service provided by Tevanza. Together with the project Proposal, they form a binding agreement between Tevanza and the Client.",
  },
  parts: [
    {
      id: "website",
      title: "Using this website",
      sections: [
        {
          title: "This website",
          body: [
            `This part applies to visiting the ${site.name} website. By using it, you agree to it. If you don't agree, please don't use the website.`,
          ],
        },
        {
          title: "Enquiries",
          body: [
            "Sending an enquiry starts a conversation. It doesn't create a contract, and it doesn't commit you or us to a project. The Terms of Service above apply once you accept a Proposal.",
          ],
        },
        {
          title: "Copyright",
          body: [
            `The design, text, graphics and code of this website belong to ${site.name}. You may view them for personal, non-commercial use. Copying, republishing or using them commercially needs our written permission.`,
            "Client websites, names and logos shown here belong to their respective owners.",
          ],
        },
        {
          title: "Links to other websites",
          body: [
            "We link to websites run by other people. They have their own terms and policies, and we aren't responsible for their content.",
          ],
        },
        {
          title: "Responsibility",
          body: [
            "We take care to keep this website accurate and available, but we provide it as it is and can't promise it will always be free of errors or interruptions. To the extent the law allows, we aren't liable for loss that results from using it.",
          ],
        },
      ],
    },
    {
      id: "privacy",
      title: "Privacy policy",
      sections: [
        {
          title: "What we collect",
          body: [
            "When you send the enquiry form, we receive your name, email address and message. We also receive your WhatsApp number, project type and preferred start time if you choose to give them, and a record that you agreed to our Terms of Service.",
            "Our server briefly uses your IP address to limit repeated submissions. Our hosting provider may also keep standard technical logs.",
          ],
        },
        {
          title: "How we use it",
          body: [
            "We use your details to answer your enquiry and to discuss the project you ask about. We don't sell them.",
          ],
        },
        {
          title: "Who handles it",
          body: [
            "This website is hosted by Vercel, and our email is provided by Zoho. Both process your details so that your enquiry can reach us.",
          ],
        },
        {
          title: "Cookies and tracking",
          body: [
            "This website doesn't set cookies and doesn't use analytics or advertising trackers.",
          ],
        },
        {
          title: "How long we keep it",
          body: [
            "We keep your enquiry for as long as we need it to reply to you and to manage any work that follows.",
          ],
        },
        {
          title: "Your choices",
          body: [
            "You can ask us to show you, correct or delete the details you sent us. Write to us from the address you used in the form.",
          ],
        },
        {
          title: "Changes to this page",
          body: ["If we change this policy, we update this page and the date at the top."],
        },
      ],
    },
  ],
};
