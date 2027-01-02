/**
 * What Neel knows and what he says. The shop, Lantern Lane, is invented. Every reply here has a recording in
 * public/sites/parley/voice, made from the third item when the words are written differently from how they are said.
 */
export type Reply = [text: string, said?: string];

/** The shop's help pages. `words` is what the search looks for; replies run brisk, plain, warm. */
export const docs: { id: string; title: string; words: string; page: string[]; line: number; mood: "talk" | "warm" | "sorry"; replies: [Reply, Reply, Reply] }[] = [
  {
    id: "delivery", title: "Delivery", mood: "talk", line: 1,
    words: "where parcel order late deliver delivery deliveries arriving track tracking shipped shipping ship long come package courier dispatch when",
    page: ["Orders placed before 2 PM leave the same day.", "Metro cities take two days. Everywhere else takes four.", "You get a tracking link by text when it leaves."],
    replies: [["Two days to a metro city, four anywhere else."], ["Parcels take two days to metro cities and four days everywhere else. You get a tracking link when yours leaves."], ["Nearly there! Parcels take two days to the big cities and four to everywhere else, and we text you a link so you can watch it travel."]],
  },
  {
    id: "returns", title: "Returns and refunds", mood: "warm", line: 0,
    words: "return returns refund refunds money back send exchange changed change mind wrong cancel cancelled",
    page: ["Send anything back within 30 days, lit or unlit.", "Refunds reach your account in five working days.", "We pay for the return label."],
    replies: [["You have 30 days. The refund takes five working days.", "You have thirty days. The refund takes five working days."], ["You can send anything back within 30 days, even if you have used it. The refund reaches you in five working days.", "You can send anything back within thirty days, even if you have used it. The refund reaches you in five working days."], ["Of course, no hard feelings. You have 30 days, even if you have switched it on, and we pay for the label.", "Of course, no hard feelings. You have thirty days, even if you have switched it on, and we pay for the label."]],
  },
  {
    id: "broken", title: "Something arrived broken", mood: "sorry", line: 1,
    words: "broken broke crack cracked smashed damaged damage shattered glass dented faulty defective working",
    page: ["If glass breaks on the way, we replace it.", "Send one photo and a new one leaves the next day.", "Please do not post the pieces back."],
    replies: [["Send one photo. A new one leaves tomorrow."], ["I'm sorry about that. Send us one photo and a new one leaves the next day. You don't need to return the pieces."], ["Oh no, I'm so sorry. Send me one photo and a new one leaves tomorrow. And please don't post the pieces back, glass is nasty stuff."]],
  },
  {
    id: "bulb", title: "Bulbs", mood: "talk", line: 0,
    words: "bulb bulbs led watt watts fit fits light warm dim dimmable dimmer socket holder brightness bright",
    page: ["Every lamp takes an E27 bulb up to 9 watts.", "Only the Heron can be dimmed.", "Warm white looks best through paper."],
    replies: [["E27, up to 9 watts. Only the Heron dims.", "E twenty seven, up to nine watts. Only the Heron dims."], ["Every lamp takes an E27 bulb, up to 9 watts. If you want to dim it, choose the Heron.", "Every lamp takes an E twenty seven bulb, up to nine watts. If you want to dim it, choose the Heron."], ["Easy one. Any E27 bulb up to 9 watts will fit, and warm white looks lovely through the paper shades.", "Easy one. Any E twenty seven bulb up to nine watts will fit, and warm white looks lovely through the paper shades."]],
  },
  {
    id: "clean", title: "Cleaning a paper shade", mood: "talk", line: 0,
    words: "clean cleaning dust dusty wash stain stained paper shade shades dirty wipe water",
    page: ["Use a dry, soft brush. Never water.", "Stains do not come out of paper.", "New shades cost ₹900 and take a minute to swap."],
    replies: [["Dry brush, never water."], ["Use a dry, soft brush and never water. If it is stained, a new shade is ₹900.", "Use a dry, soft brush and never water. If it is stained, a new shade is nine hundred rupees."], ["Gently does it: a dry, soft brush and never any water. If it's past saving, a new shade takes a minute to swap."]],
  },
  {
    id: "hours", title: "The shop", mood: "warm", line: 0,
    words: "open opening hours shop visit store time sunday monday close closed address today tomorrow weekend",
    page: ["Open 11 to 7, Tuesday to Sunday.", "Mondays are for mending.", "Bring an old lamp and we will rewire it."],
    replies: [["11 to 7, Tuesday to Sunday.", "Eleven to seven, Tuesday to Sunday."], ["The shop is open from 11 to 7, Tuesday to Sunday. We are closed on Mondays.", "The shop is open from eleven to seven, Tuesday to Sunday. We are closed on Mondays."], ["We'd love to see you. We're open 11 to 7, Tuesday to Sunday. Bring an old lamp along and we'll rewire it.", "We'd love to see you. We're open eleven to seven, Tuesday to Sunday. Bring an old lamp along and we'll rewire it."]],
  },
  {
    id: "heron", title: "The Heron lamp", mood: "talk", line: 0,
    words: "heron price cost much reading desk brass black tall height size lamp buy colour color recommend guarantee guaranteed warranty",
    page: ["The Heron is a reading lamp in brass or black, ₹3,400.", "It is 42 cm tall and the neck turns all the way round.", "It is guaranteed for five years."],
    replies: [["₹3,400, in brass or black.", "Three thousand four hundred rupees, in brass or black."], ["The Heron is our reading lamp. It is ₹3,400, in brass or black, and guaranteed for five years.", "The Heron is our reading lamp. It is three thousand four hundred rupees, in brass or black, and guaranteed for five years."], ["Good taste! The Heron is our reading lamp. It comes in brass or black, the neck turns all the way round, and it's guaranteed for five years."]],
  },
];

/** When nothing in the pages fits. He says so and fetches a person. */
export const unsure: [Reply, Reply, Reply] = [["That isn't in our pages. I've asked Arjun."], ["I can't find that in our help pages, so I won't guess. I have passed it to Arjun."], ["Good question, and I honestly don't know. Rather than guess, I've asked Arjun to write back to you."]];

/** Small talk: id, words to match, mood, reply. */
export const chat: [id: string, match: string, mood: "talk" | "warm" | "sorry", reply: Reply][] = [
  ["hello", "^(hi|hello|hey|namaste|good (morning|afternoon|evening))\\b", "warm", ["Hello! Ask me about a lamp, a parcel or a bulb."]],
  ["person", "are you (a |an )?(real|human|person|robot|bot|ai|machine)|is this (a )?(person|human|bot|robot)", "warm", ["No, I'm software with a face and a voice. If you'd like a person, say so and I'll fetch one."]],
  ["human", "(talk|speak|connect|put me|get me|want|need).*(human|person|someone|manager|agent|meera)", "warm", ["Of course. I'll pass this to Arjun with everything you've told me, so you won't have to repeat it."]],
  ["who", "who are you|your name|what are you|what can you do|what do you do", "warm", ["I'm Neel. I answer customers using a business's own help pages, and I show which line each answer came from."]],
  ["thanks", "\\b(thanks|thank you|thankyou|great|perfect|cheers|brilliant)\\b", "warm", ["Any time. Anything else I can help with?"]],
  ["yes", "^(yes|yes please|sure|ok|okay|please do|go ahead)\\b", "talk", ["In a real shop I'd look up your order here. This one is a demonstration, so there is nothing to find."]],
  ["bye", "\\b(bye|goodbye|see you|that's all|thats all|no thanks|nothing else)\\b", "warm", ["Take care. I'll be here all night."]],
];

/** Lines he says at set moments on the site. */
export const lines: Record<string, [mood: "talk" | "warm" | "sorry", reply: Reply]> = {
  welcome: ["warm", ["Hi, I'm Neel. I answer your customers, out loud or in writing, using only what you've told me. Go on, ask me something."]],
  call: ["warm", ["Lantern Lane, this is Neel. How can I help?"]],
  again: ["talk", ["Sorry, I didn't catch that. Could you say it again?"]],
  teach: ["talk", ["I've read it. Ask me anything that's in there, and then something that isn't."]],
  clash: ["talk", ["I've read it, and two of your lines disagree. I've marked them so you can choose which one is right."]],
  night: ["warm", ["Good morning. Fourteen conversations overnight, and thirteen are finished. One person wants forty lamps for a restaurant, so that one is yours."]],
  hi1: ["warm", ["Hello! How can I help today?"]],
  hi2: ["talk", ["Welcome. Ask me anything about your order."]],
  hi3: ["warm", ["Hi there. I know this shop inside out. What would you like to know?"]],
};

/**
 * What he knows about Tevanza, the studio behind this site. Nothing on the page points to it: he only speaks of it when
 * somebody brings it up, in any spelling. Every fact comes from the studio's own website. Keep the two in step.
 */
export const studio: { id: string; title: string; words: string; page: string[]; line: number; mood: "talk" | "warm" | "sorry"; reply: Reply; go: [label: string, href: string] }[] = [
  { id: "s-about", title: "Tevanza, the studio", mood: "warm", line: 0, words: "about studio company agency based location bengaluru bangalore city", go: ["Visit Tevanza", "/"], page: ["Tevanza is a founder-led digital studio in Bengaluru.", "It designs and builds websites and web applications.", "You work directly with the people who build it."], reply: ["Tevanza is the studio that made me. It's a founder-led digital studio in Bengaluru, run by Prajwal and Pratik, and it designs and builds websites."] },
  { id: "s-founders", title: "The founders of Tevanza", mood: "warm", line: 0, words: "founder founders cofounder owner owners owns runs run started team people ceo behind", go: ["Meet the founders", "/#founders"], page: ["Prajwal A B, co-founder: Technology and Development.", "Pratik G, co-founder: Digital Strategy and Project Development.", "Both stay directly involved in every project."], reply: ["Tevanza has two co-founders. Prajwal looks after technology and development. Pratik looks after digital strategy and project development. Clients work with them directly."] },
  { id: "s-prajwal", title: "Prajwal A B", mood: "warm", line: 0, words: "", go: ["See Prajwal's portfolio", "https://prajwalportfolio.pythonanywhere.com/"], page: ["Prajwal A B is a co-founder of Tevanza. His focus is technology and development.", "He stays directly involved in the work."], reply: ["Prajwal is a co-founder of Tevanza. His side is technology and development, so he is one of the people who actually build what you see."] },
  { id: "s-pratik", title: "Pratik G", mood: "warm", line: 0, words: "", go: ["See Pratik's portfolio", "https://pratikportfolio.pythonanywhere.com/"], page: ["Pratik G is a co-founder of Tevanza. His focus is digital strategy and project development.", "He stays directly involved in the work."], reply: ["Pratik is a co-founder of Tevanza. His side is digital strategy and project development, so he shapes the plan and sees the project through."] },
  { id: "s-services", title: "What Tevanza makes", mood: "talk", line: 0, words: "service services offer offers make makes build builds design designs develop development app apps application website websites web landing 3d help", go: ["See the services", "/services/"], page: ["Website design, website development, business and landing pages, and custom web applications.", "Premium 3D websites are quoted one by one."], reply: ["Tevanza does website design, website development, business and landing pages, and custom web applications. There are 3D websites too, like a house you can walk through and a rocket you can fly.", "Tevanza does website design, website development, business and landing pages, and custom web applications. There are three dee websites too, like a house you can walk through and a rocket you can fly."] },
  { id: "s-process", title: "How Tevanza works", mood: "talk", line: 0, words: "process steps step approach method work works working stages phases", go: ["See the six steps", "/#approach"], page: ["Six steps: requirements, planning, design and development, review, testing, handover.", "You always know what is done and what comes next."], reply: ["There are six steps. Understand what you need, plan it, design and build it, review it with you, test it, then hand it over. You can see where things stand the whole way."] },
  { id: "s-time", title: "How long Tevanza takes", mood: "talk", line: 0, words: "long time weeks days timeline deadline fast quick quickly duration revisions changes rounds", go: ["See the services", "/services/"], page: ["A typical website takes 3 to 4 weeks, confirmed after the first talks.", "Two agreed rounds of changes are included before launch."], reply: ["A typical website takes 3 to 4 weeks, and that is confirmed after the first talks. You get two agreed rounds of changes before it goes live.", "A typical website takes three to four weeks, and that is confirmed after the first talks. You get two agreed rounds of changes before it goes live."] },
  { id: "s-price", title: "What Tevanza charges", mood: "talk", line: 0, words: "price prices pricing cost costs charge charges much budget quote rate rates fee fees expensive cheap", go: ["Ask for a quote", "/#contact"], page: ["Each project is quoted on its own, once the scope is clear.", "Domains and hosting are paid to those companies separately."], reply: ["Tevanza quotes each project on its own, once it's clear what you need. Domains and hosting are paid to those companies separately."] },
  { id: "s-contact", title: "Reaching Tevanza", mood: "warm", line: 0, words: "contact reach email mail phone call whatsapp hire talk message speak start project book number", go: ["Contact Tevanza", "/#contact"], page: ["Use the form on the Tevanza site, email or WhatsApp.", "Replies come within 12 hours."], reply: ["You can use the contact form on the Tevanza site, send an email, or message on WhatsApp. They reply within 12 hours.", "You can use the contact form on the Tevanza site, send an email, or message on WhatsApp. They reply within twelve hours."] },
  { id: "s-work", title: "Work by Tevanza", mood: "talk", line: 0, words: "portfolio clients client projects examples done built previous past showcase templates template sites", go: ["See the work", "/work/"], page: ["Synkyn Studios, a film and creative studio in Bengaluru, and BSM Security, an agency in Goa.", "There are more than 50 template designs to explore."], reply: ["Two live sites for clients are Synkyn Studios, a film and creative studio in Bengaluru, and BSM Security, an agency in Goa. There are more than 50 template designs to explore as well.", "Two live sites for clients are Sinkin Studios, a film and creative studio in Bengaluru, and B S M Security, an agency in Goa. There are more than fifty template designs to explore as well."] },
  { id: "s-after", title: "After a Tevanza launch", mood: "talk", line: 0, words: "support after launch maintenance fix fixes bugs bug handover warranty guarantee guaranteed", go: ["See what is included", "/services/"], page: ["Defects are covered for 30 days after going live.", "You get a handover with the documentation you need."], reply: ["After launch, defects are covered for 30 days, and you get a proper handover with the documentation you need.", "After launch, defects are covered for thirty days, and you get a proper handover with the documentation you need."] },
  { id: "s-why", title: "Why people choose Tevanza", mood: "warm", line: 0, words: "why choose better best different good special trust reliable", go: ["Read why", "/#about"], page: ["You work directly with the founders who build it.", "The plan, the progress and the deadline stay clear."], reply: ["Because you talk to the two people doing the work. The steps are agreed first, you hear how it is going, and if something changes the date, they tell you."] },
  { id: "s-name", title: "What Tevanza means", mood: "warm", line: 0, words: "mean means meaning name stand stands motto slogan", go: ["Visit Tevanza", "/"], page: ["Tevanza means the tech that moves your business ahead."], reply: ["The studio puts it like this. Tevanza means the tech that moves your business ahead."] },
];
