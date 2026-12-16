import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/parley/${page && `${page}/`}`;
const ic = (d: string) => `<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`;
const spark = ic("M10 2c.6 4.600 3.400 7.400 8 8-4.600.6-7.400 3.400-8 8-.6-4.600-3.400-7.400-8-8 4.600-.6 7.400-3.400 8-8z");

/** The help pages of an invented lamp shop. The demo answers from these and from nothing else. */
const docs: [string, string, string, string, string, string][] = [
  ["delivery", "Where is my parcel", "where parcel order late deliver delivery arrive track tracking shipped shipping", "Orders leave the same day if placed before 2 PM. Metro cities take two days and everywhere else takes four.", "Two days to a metro city, four anywhere else. It leaves today if you order before 2 PM.", "Nearly there! Parcels take two days to the big cities and four to everywhere else, and anything ordered before 2 PM leaves the same day. Want me to look up yours?"],
  ["returns", "Returns", "return returns refund money back send exchange changed mind wrong", "Send anything back within 30 days, lit or unlit. Refunds reach your account in five working days.", "You have 30 days. The refund takes five working days.", "Of course, no hard feelings. You have 30 days, even if you have switched it on, and the money is back with you in five working days. Shall I send you a label?"],
  ["broken", "Something arrived broken", "broken crack cracked smashed damaged damage arrived shattered glass", "If glass breaks on the way, we replace it. Send one photo. No need to return the pieces.", "Send one photo. A new one leaves tomorrow.", "Oh no, I'm sorry. Send me one photo and a new one leaves tomorrow. Please don't post the pieces back, glass is nasty stuff."],
  ["bulb", "Which bulb do I need", "bulb bulbs led watt fit light warm dim dimmable socket holder", "Every lamp takes an E27 bulb up to 9 watts. Only the Heron can be dimmed.", "E27, up to 9 watts. Only the Heron dims.", "Easy one. Any E27 bulb up to 9 watts will fit, and a warm white looks best through the paper shades. If you'd like to dim it, that's just the Heron."],
  ["clean", "Cleaning a paper shade", "clean cleaning dust wash stain paper shade dirty wipe", "Use a dry, soft brush. Never water. Stains do not come out, but shades can be bought on their own for ₹900.", "Dry brush, never water. New shades are ₹900.", "Gently does it: a dry, soft brush and never any water. If it's past saving, a new shade is ₹900 and takes a minute to swap."],
  ["hours", "When are you open", "open hours shop visit store time sunday close closed address", "The shop is open 11 to 7, Tuesday to Sunday. Mondays are for mending.", "11 to 7, Tuesday to Sunday.", "We'd love to see you. We're open 11 to 7, Tuesday to Sunday. Mondays we sit in the back and mend things."],
];

const feats: [string, string, string][] = [
  ["Reads what you already have", "Point it at your help pages, or paste an old email. It learns in about the time it takes to make tea.", "12 pages read. 3 of them disagree about refunds."],
  ["Sounds like you", "It copies your greetings, your full stops and how often you say sorry.", "You say 'no worries' a lot. Keep that?"],
  ["Shows where an answer came from", "Every reply carries the line it was based on, so you can fix the line and not the reply.", "From Returns, second paragraph"],
  ["Knows when to stop", "If the answer is not in your pages, it says so and fetches a person.", "I'm not sure about this one. Asking Meera."],
  ["Hands over politely", "You get the whole conversation in three lines. Nobody has to explain it twice.", "Cracked shade, wants a refund, has been very patient."],
  ["Works while you sleep", "Most questions come after dinner. Most answers were written months ago.", "3:07 AM. Answered in 4 seconds."],
  ["Tells you what to write next", "On Fridays you get the five questions nobody could answer.", "Nine people asked about gift wrap."],
];

const mock = `
<div class="lap" data-lap><div class="screen"><div class="win"><aside><b>Inbox</b>${[["Lamp arrived cracked", "now", 1], ["Is the Heron dimmable?", "2:51", 0], ["Refund?", "2:20", 0], ["Open on Sunday?", "1:48", 0]].map(([t, w, on]) => `<p class="${on ? "on" : ""}"><span>${t}</span><small>${w}</small></p>`).join("")}</aside>
<div class="conv" data-conv aria-live="off"><p class="them">Hi, my lamp came today and the shade is cracked :(</p><p class="us">Oh no, I'm sorry. Send me one photo and a new one leaves tomorrow.</p><p class="src">${spark}From "Something arrived broken"</p></div></div></div><div class="base"></div></div>`;

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="hero"><canvas data-dusk aria-hidden="true"></canvas><div class="w"><div class="txt"><h1><span data-in>Answers in your voice, at 3 AM</span></h1><ul class="pts">${[["M3 5h14v9H8l-4 3v-3H3z", "Replies to customers from your own help pages"], ["M4 10l4 4 8-9", "Shows the line each answer came from"], ["M10 4v12M4 10h12", "Joins email, website chat and texts"], ["M10 3a7 7 0 1 0 7 7M10 6v4l3 2", "Wakes you only when it should"]].map(([d, t]) => `<li>${ic(d)}${t}</li>`).join("")}</ul><div class="acts"><a class="cta" href="${at("try")}">Talk to it</a><a class="gh" href="${at("start")}">Set it up</a></div></div>${mock}</div></section>
<section class="w sec"><h2>What Parley takes off your hands</h2><div class="acc" data-acc>${feats.map(([t, d, q], i) => `<div class="row"><h3><button type="button" aria-expanded="${!i}" aria-controls="f${i}"><span>${t}</span><i>0${i + 1}</i></button></h3><div class="pan" id="f${i}" ${i ? "inert" : ""}><div><p>${d}</p><p class="bub">${q}</p></div></div></div>`).join("")}</div></section>
<section class="tone"><div class="w"><div class="glass"><div class="tl"><h2>How do you talk?</h2><p>Drag it until it sounds like you.</p><input type="range" min="0" max="2" step="1" value="1" data-tone aria-label="Tone of voice"><div class="ends"><span>Brisk</span><span>Plain</span><span>Warm</span></div></div><div class="say"><p class="them">my lamp arrived with a crack in it</p><p class="us" data-said aria-live="polite">${docs[2][3]}</p></div></div></div></section>
<section class="w sec night"><p class="clock" data-clock>3:07</p><div><h2>You were asleep. It went fine.</h2><p>In the morning there is one short note: what was asked, what was answered, and the one thing that needs you.</p><div class="note"><p><b>Good morning.</b> 14 conversations overnight, 13 finished.</p><p>One person wants 40 lamps for a restaurant. I said you would write back before noon.</p></div></div></section>
<section class="w sec joins"><h2>Sits inside what you use</h2><ul>${["Email", "Website chat", "Text messages", "Shop orders", "Help pages", "Spreadsheets", "Calendar", "Phone, soon"].map((x) => `<li>${x}</li>`).join("")}</ul></section>`,
  },
  {
    path: "try",
    title: "Talk to it",
    html: `
<section class="w trytop"><h1 data-in>Be a customer for a minute</h1><p class="lead">Parley has read the help pages of a lamp shop that does not exist. Ask it something. Then ask it something it cannot know.</p></section>
<section class="w lab"><div class="chat glass"><div class="feed" data-feed role="log" aria-label="Conversation"><p class="us">Hello! Ask me about a lamp, a parcel or a bulb.</p></div><div class="sug" data-sug>${["Where is my parcel?", "Can I return it?", "Which bulb fits?", "Do you sell chairs?"].map((x) => `<button type="button" class="gh sm">${x}</button>`).join("")}</div><form data-ask><input name="q" autocomplete="off" required maxlength="140" aria-label="Your question" placeholder="Type a question"><button class="cta" type="submit">Ask</button></form><div class="mini"><label for="tone2">Tone</label><input id="tone2" type="range" min="0" max="2" step="1" value="1" data-tone2><output data-tonen>Plain</output></div></div>
  <div class="pagesd"><h2>What it has read</h2>${docs.map(([id, t, , d]) => `<article data-doc="${id}"><h3>${t}</h3><p>${d}</p></article>`).join("")}</div></section>
<p class="w fineprint">This is a scripted demonstration that matches words on your own device. It is not a live AI model, and nothing you type is sent anywhere.</p>`,
  },
  {
    path: "product",
    title: "How it works",
    html: `
<section class="w trytop"><h1 data-in>From a pile of old emails to a calm inbox</h1></section>
<section class="w steps">${([
      ["Read", "It reads, once", "Help pages, past replies, the PDF with the warranty. It marks every place where two pages disagree, and asks you which one is right.", `<div class="dis"><p><s>Refunds take 3 days</s></p><p><mark>Refunds take 5 working days</mark></p><span>Your pages say both. Which one?</span></div>`],
      ["Draft", "It drafts, you watch", "For the first week it only suggests. You press send, or you fix it. Every fix is remembered.", `<div class="dis"><p>We are sorry for <s>any inconvenience caused</s> <mark>the mess</mark>.</p><span>Noted: you never say "inconvenience".</span></div>`],
      ["Answer", "It answers, with limits", "You choose which subjects it may finish on its own. Everything else waits for a person.", `<div class="lims" data-lims>${[["Delivery", 1], ["Returns", 1], ["Bulbs and care", 1], ["Complaints", 0], ["Anything with the word 'lawyer'", 0]].map(([n, v]) => `<label><span>${n}</span><input type="checkbox" role="switch" ${v ? "checked" : ""}></label>`).join("")}<span data-limn aria-live="polite">3 of 5 subjects answered without you</span></div>`],
      ["Tell", "It tells you what is missing", "Each Friday: the questions it could not answer, sorted by how many people asked.", `<ol class="ask5">${[["Do you gift wrap?", 9], ["Can I hang it outside?", 6], ["Is the cord cotton?", 4], ["Do you ship to Nepal?", 2]].map(([q, n]) => `<li><i style="width:${(n as number) * 11}%"></i><span>${q}</span><b>${n}</b></li>`).join("")}</ol>`],
    ] as const).map(([k, h, d, v], i) => `<article><div><p class="num">0${i + 1}<span>${k}</span></p><h2>${h}</h2><p>${d}</p></div><div class="glass vis">${v}</div></article>`).join("")}</section>
<section class="w sec safe"><h2>What it will not do</h2><ul>${[["Guess", "No source, no answer."], ["Pretend", "If someone asks whether it is a person, it says no."], ["Learn from others", "Your pages stay yours. They are never mixed with another shop's."], ["Keep things", "Delete a conversation and it is gone in a day."]].map(([a, b]) => `<li><b>${a}</b><p>${b}</p></li>`).join("")}</ul></section>`,
  },
  {
    path: "pricing",
    title: "Pricing",
    html: `
<section class="w trytop"><h1 data-in>Pay for finished conversations</h1><p class="lead">If a person had to step in, it is free. The first 200 each month are free as well.</p></section>
<section class="w calc"><div class="glass"><label for="n">Conversations a month</label><output for="n" data-n>1,200</output><input id="n" type="range" min="0" max="100" value="40" data-conv2><div class="ends"><span>50</span><span>20,000</span></div></div><div class="bill"><p><b data-cost>₹3,200</b> a month</p><dl><div><dt>Finished by Parley</dt><dd data-done></dd></div><div><dt>Passed to you, free</dt><dd data-pass></dd></div><div><dt>Free each month</dt><dd>200</dd></div><div><dt>Each one after that</dt><dd>₹4</dd></div></dl><a class="cta" href="${at("start")}">Start with 200 free</a><p class="small">Worked out on five in six being finished without you. Yours will differ.</p></div></section>
<section class="w sec"><h2>Things people ask us</h2><div class="acc" data-acc>${([["Is there a contract?", "No. Turn it off on any day and you pay for what was finished up to then."], ["How many languages?", "Eleven, including Hindi, Marathi, Tamil and Bengali. It replies in whichever one it was asked in."], ["Does it cost more for more people?", "No. Invite everyone, including your accountant."], ["What if it gets something wrong?", "Press 'that's wrong'. It writes to the customer, says sorry, and shows you the line that misled it."]]).map(([q, a], i) => `<div class="row"><h3><button type="button" aria-expanded="${!i}" aria-controls="q${i}"><span>${q}</span><i>0${i + 1}</i></button></h3><div class="pan" id="q${i}" ${i ? "inert" : ""}><div><p>${a}</p></div></div></div>`).join("")}</div></section>`,
  },
  {
    path: "start",
    title: "Set it up",
    html: `
<section class="w trytop"><h1 data-in>Paste one thing you wrote</h1><p class="lead">An old reply to a customer is perfect. We will show you what Parley notices about it.</p></section>
<section class="w setup"><form data-setup class="glass"><label for="paste">Your writing</label><textarea id="paste" rows="9" data-paste>Hi Anil, so sorry about the wait! The lamp left us this morning and should be with you by Thursday. Shout if it isn't. Thanks, Meera</textarea><label for="em">Where should we send it?</label><input id="em" type="email" name="email" required autocomplete="email" placeholder="you@yourshop.in"><button class="cta" type="submit">Make my Parley</button><p role="status"></p></form>
  <div class="reads"><h2>What it notices</h2><dl data-reads aria-live="polite"></dl></div></section>`,
  },
];

const nav = [["product", "How it works"], ["try", "Try it"], ["pricing", "Pricing"]];
const mark = `<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M4 4h20v14H13l-6 6v-6H4z"/><circle cx="10" cy="11" r="1.500"/><circle cx="18" cy="11" r="1.500"/></svg>`;

export const parley: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="pl" data-page="${path || "home"}"><script type="application/json" data-docs>${JSON.stringify(docs)}</script>
  <header class="dock"><a class="lg" href="${at()}" aria-label="Parley home">${mark}<span>Parley</span></a><nav aria-label="Parley">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><a class="cta" href="${at("start")}">Start</a></header>
  ${html}
  <footer class="pl-foot"><div class="w"><a class="word" href="${at()}" aria-label="Parley home">Parley</a><nav aria-label="Footer, Parley">${[...nav, ["start", "Set it up"]].map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><p>Concept design by Tevanza. A fictional product with invented conversations. It is not connected to any AI service.</p></div></footer>
</div>`,
};
