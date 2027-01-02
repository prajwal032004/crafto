import type { Site, SitePage } from "./types";
import { facts } from "./parley-facts";
import { chat, common, docs, lines, studio, unsure } from "./parley-words";

const at = (page = "") => `/templates/parley/${page && `${page}/`}`;
const file = (name: string) => `/sites/parley/neel/${name}`;
const ic = (d: string, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const arrow = ic('<path d="M5 12h14M13 6l6 6-6 6"/>');
const mic = ic('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>');
const play = ic('<path d="M8 5.5v13l10.500-6.500z" fill="currentColor"/>', "play");
const sound = ic('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>');
const send = ic('<path d="M12 19V5M6 11l6-6 6 6"/>');

/** Where Neel stands. The still picture is there first; the moving one replaces it once it has loaded. */
const neel = (cls = "", eager = false) => `<div class="st ${cls}" data-neel role="img" aria-label="Neel, a 3D man in a dark checked suit and white shirt"><img class="still" src="${file("neel.webp")}" width="1200" height="1200" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}></div>`;
const ask = (id: string, place: string, mics = true) => `<form class="ask" data-ask><label class="vh" for="${id}">Your question</label><input id="${id}" name="q" autocomplete="off" maxlength="140" required placeholder="${place}">${mics ? `<button class="rb" type="button" data-mic aria-label="Ask with your microphone" aria-pressed="false">${mic}</button>` : ""}<button class="rb go" type="submit" aria-label="Ask">${send}</button></form>`;
const tones = (name: string) => `<fieldset class="seg" data-tones><legend class="vh">How he talks</legend>${["Brisk", "Plain", "Warm"].map((t, i) => `<label><input type="radio" name="${name}" value="${i}" ${i === 1 ? "checked" : ""}><span>${t}</span></label>`).join("")}</fieldset>`;
const sheet = (d: (typeof docs)[number], on = -1) => `<h3>${d.title}</h3>${d.page.map((l, i) => `<p>${i === on ? `<mark>${l}</mark>` : l}</p>`).join("")}`;
const doc = (id: string) => docs.find((d) => d.id === id)!;
const wave = `<span class="wave" aria-hidden="true">${"<i></i>".repeat(48)}</span>`;

const night: [time: number, who: string, text: string, about: string][] = [
  [21.2, "Farah", "Which bulb fits the Heron?", "Bulbs"], [21.6, "Joseph", "Where is my parcel?", "Delivery"], [22.1, "Ishaan", "Are you open on Sunday?", "The shop"], [22.4, "Kabir", "How do I dust a paper shade?", "Cleaning"],
  [22.9, "Dev", "Can I return it if I have used it?", "Returns"], [23.3, "Omar", "My shade came cracked", "Broken"], [23.8, "Vikram", "When do refunds arrive?", "Returns"], [24.7, "Sahil", "Is the Heron dimmable?", "Bulbs"],
  [25.4, "Arnav", "Can I have 40 lamps for a restaurant?", ""], [26.1, "Rohan", "How tall is the Heron?", "The Heron"], [27.1, "Nikhil", "The glass broke on the way", "Broken"], [28.3, "Tariq", "Do you post to small towns?", "Delivery"], [29.5, "Aditya", "Can you rewire my old lamp?", "The shop"], [30.6, "Manav", "How long is the guarantee?", "The Heron"],
];

const pages: SitePage[] = [
  {
    path: "",
    title: "An assistant who answers out loud",
    html: `
<section class="hero room">${neel("", true)}<div class="w"><div class="say">
  <h1 data-in>Your customers ask. Neel answers.</h1>
  <p class="lead" data-in>An AI assistant with a face and a voice. He learns from your help pages and shows the line behind each answer.</p>
  <div data-in class="talk" data-talk>${ask("q-home", "Ask about a lamp, a date, a sum or a fact")}
    <div class="under"><div class="chips" data-chips><button type="button" class="chip hi" data-say="welcome">${play}Hear him say hello</button>${["Where is my parcel?", "What time is it?", "What is 12 × 15?"].map((q) => `<button type="button" class="chip" data-q="${q}">${q}</button>`).join("")}<button type="button" class="chip" data-quiz>Surprise me</button></div>
    <div class="reply" data-reply hidden><p class="cap" data-cap aria-live="polite"></p><p class="from" data-from></p><button type="button" class="chip" data-again>Ask something else</button></div></div></div>
</div></div><button type="button" class="snd" data-sound aria-pressed="true">${sound}<span>Sound on</span></button></section>

<section class="w one src"><div class="hd"><h2>He can point to the line he used</h2><p>If your pages don't answer a question about your shop, he says so and asks a person.</p></div>
  <div class="srcs" data-src><div class="qs" role="group" aria-label="Questions">${[["delivery", "How long will my order take?"], ["returns", "When do I get my refund?"], ["bulb", "Which bulb do I buy?"], ["clean", "Can I wash the shade?"], ["", "Do you sell chairs?"]].map(([id, q], i) => `<button type="button" data-id="${id}" aria-pressed="${!i}"><span>${q}</span>${arrow}</button>`).join("")}</div>
  <div class="paper" data-paper aria-live="polite">${sheet(doc("delivery"), 1)}</div>
  <div class="said"><p data-srep>${doc("delivery").replies[1][0]}</p><button type="button" class="b2" data-shear="delivery-1">${play}<span>Hear it</span></button></div></div></section>

<section class="tone"><div class="w one"><div class="tl"><h2>Same answer, your manners</h2><p class="lead">Move from brisk to warm and listen to the difference.</p>
  <div class="pick" data-topics role="group" aria-label="Situation">${[["broken", "Arrived broken"], ["returns", "Wants a refund"], ["hours", "Opening times"]].map(([id, t], i) => `<button type="button" class="chip" data-id="${id}" aria-pressed="${!i}">${t}</button>`).join("")}</div>
  <div class="sl"><input type="range" min="0" max="2" step="1" value="2" data-tone aria-label="Tone of voice" aria-valuetext="Warm"><div class="ends" aria-hidden="true"><span>Brisk</span><span>Plain</span><span>Warm</span></div></div></div>
  <div class="tr"><blockquote data-said aria-live="polite">${doc("broken").replies[2][0]}</blockquote><button type="button" class="player" data-hear aria-label="Play this answer"><span class="pb">${play}</span>${wave}<output data-len>0:07</output></button></div></div></section>

<section class="w one night" data-night><div class="nl"><h2>You were asleep. It went fine.</h2><p class="lead">Drag the clock through one night at the shop.</p><p class="clock" aria-hidden="true"><b data-clock>7:00</b><span data-ampm>AM</span></p><input type="range" min="21" max="31" step="0.1" value="31" data-hours aria-label="Time of night" aria-valuetext="7:00 AM"><div class="ends" aria-hidden="true"><span>9 PM</span><span>2 AM</span><span>7 AM</span></div></div>
  <div class="nr"><p class="sum"><b data-ndone>13</b> finished without you <span data-nyou>and 1 waiting for you</span></p><ol data-nlist>${night.map(([t, who, text, about]) => `<li data-t="${t}" ${about ? "" : 'class="you"'}><time>${((Math.floor(t) + 11) % 12) + 1}:${String(Math.round((t % 1) * 60)).padStart(2, "0")}</time><p><b>${who}</b> ${text}</p><span>${about ? "Answered" : "Yours"}</span></li>`).join("")}</ol><button type="button" class="b2" data-say2="night">${play}<span>Hear the morning note</span></button></div></section>

<section class="duo"><div class="w one"><h2>Two places where you stay in charge</h2><div class="cards">
  <a class="card" href="${at("teach")}"><div class="mini paper"><p>Refunds take <mark>3 days</mark>.</p><p>Refunds reach you in <mark>5 working days</mark>.</p><small>Two lines disagree</small></div><h3>Teach him your pages ${arrow}</h3><p>Paste your own text. He finds what is missing and what clashes, then answers from it.</p></a>
  <a class="card" href="${at("inbox")}"><div class="mini mail"><p><b>Omar</b> My shade came cracked</p><p class="dr">I'm sorry about that. Send us one photo and a new one leaves the next day.</p><span class="fk"><i>Send</i><i>Edit</i><i>Pass to Arjun</i></span></div><h3>Approve before he sends ${arrow}</h3><p>Start with drafts only. Let him finish a subject alone when you trust him with it.</p></a></div></div></section>

<section class="end"><div class="w one"><h2>₹4 for a finished conversation. Nothing if a person had to step in.</h2><div class="acts"><a class="b1 ink" href="${at("start")}">Set up your Neel</a><a class="b2 dk" href="${at("pricing")}">Work out your bill</a></div></div></section>`,
  },
  {
    path: "try",
    title: "Call Neel",
    html: `
<section class="call" data-call data-state="ready"><div class="scr room">${neel("", true)}<div class="top"><p class="stt"><i></i><span data-state-text aria-live="polite">Ready</span><time data-time>0:00</time></p><button type="button" class="snd" data-sound aria-pressed="true">${sound}<span>Sound on</span></button></div>
  <div class="intro" data-intro><h1>Call a shop that never closes</h1><p class="lead">You are a customer of Lantern Lane, an invented lamp shop. Neel picks up.</p><button type="button" class="b1" data-begin>Start the call</button></div>
  <p class="cap big" data-cap aria-live="polite"></p>
  <div class="over" data-over hidden><h2 tabindex="-1">Call ended</h2><dl data-sum></dl><div class="acts"><button type="button" class="b1" data-redo>Call again</button><button type="button" class="b2" data-save>Save the transcript</button></div></div></div>
  <div class="side"><div class="read"><h2>What he is reading</h2><div class="paper" data-paper><p class="empty">The page he answers from opens here.</p></div></div><div class="log" data-log role="log" aria-label="Transcript" tabindex="0"><p class="empty">The transcript starts when he picks up.</p></div>
  <div class="ctl"><div class="chips" data-chips>${["How long will delivery take?", "Can I return it?", "Do you gift wrap?", "I want to talk to a person"].map((q) => `<button type="button" class="chip" data-q="${q}" disabled>${q}</button>`).join("")}</div>${ask("q-call", "Say or type something")}<div class="row">${tones("t-call")}<button type="button" class="b3" data-finish disabled>End call</button></div><p class="fine" data-note>This is a scripted demonstration. What you type stays on your device. The microphone uses your browser's own speech service, which may send audio to the company that makes the browser.</p></div></div></section>`,
  },
  {
    path: "teach",
    title: "Teach him",
    html: `
<section class="w bench" data-teach><div class="ed"><div class="eh"><h1>Teach Neel something</h1><p>Paste your own help page, or keep this one. It is read on your device and sent nowhere.</p></div>
  <div class="page"><label class="vh" for="own">Your text</label><textarea id="own" data-own spellcheck="false">We deliver across India. Orders reach metro cities in 2 days and other towns in 4 days.
You can return anything within 30 days of buying it.
Refunds take 3 days once we have the parcel.
Every lamp comes with a five year guarantee.
We are open from 11 to 7, Tuesday to Sunday.
Refunds reach your account in 5 working days.
Gift wrapping costs ₹60 and comes with a handwritten card.</textarea><div class="marked" data-marked hidden tabindex="0" aria-label="Your text, as he read it"></div></div>
  <div class="acts"><button type="button" class="b1 ink" data-read>Let him read it</button><button type="button" class="b2 dk" data-edit hidden>Change the text</button><label class="b2 dk up"><input type="file" accept=".txt,.md,text/plain" data-file>Open a text file</label><span class="cnt" data-cnt></span></div></div>
  <div class="rt"><div class="tst room">${neel("mid", true)}<p class="cap" data-cap aria-live="polite">Give me something to read and I will answer from it.</p></div>
  <div class="tq">${ask("q-teach", "Ask about your text", false)}<div class="chips" data-chips></div></div>
  <div class="chk" data-chk><div><h2>Lines that disagree</h2><div data-clash><p class="empty">He checks this when he reads.</p></div></div><div><h2>What customers will also ask</h2><ul data-gaps><li class="empty">He checks this too.</li></ul></div></div></div></section>
<p class="w fine bt">Your words are read aloud by a voice already on your device. His recorded voice is used everywhere else. Finding lines and clashes is done by word matching, not by a live AI model.</p>`,
  },
  {
    path: "inbox",
    title: "Inbox",
    html: `
<section class="w ibx" data-inbox><div class="ih"><h1>This morning's inbox</h1><p class="tally" data-tally aria-live="polite"></p></div>
  <div class="ig"><div class="il"><div class="tabs" role="group" aria-label="Show"><button type="button" data-tab="wait" aria-pressed="true">Waiting <b></b></button><button type="button" data-tab="done" aria-pressed="false">Done <b></b></button></div><ul data-list></ul></div>
  <article class="iv" data-view aria-live="polite"></article>
  <aside class="ir"><h2>Subjects he finishes alone</h2><div data-rules>${[["delivery", "Delivery", 1], ["hours", "Opening times", 1], ["bulb", "Bulbs", 0], ["clean", "Cleaning", 0], ["returns", "Returns and refunds", 0], ["broken", "Broken on arrival", 0]].map(([id, n, on]) => `<label class="sw"><span>${n}</span><input type="checkbox" role="switch" value="${id}" ${on ? "checked" : ""}></label>`).join("")}</div><p>Large orders, complaints and anything he cannot find always wait for a person.</p></aside></div></section>`,
  },
  {
    path: "pricing",
    title: "Pricing",
    html: `
<section class="w one pri"><div class="pl1"><h1 data-in>Pay when he finishes the job</h1><p class="lead">₹4 for each conversation finished without you. The first 200 a month are free, and so is any chat a person had to join.</p></div>
  <div class="calc"><div class="cl"><label for="n">Conversations a month <output for="n" data-n>1,200</output></label><input id="n" type="range" min="0" max="100" step="1" value="53" data-vol><div class="ends" aria-hidden="true"><span>50</span><span>20,000</span></div>
  <label for="f">Finished by Neel <output for="f" data-f>83%</output></label><input id="f" type="range" min="40" max="95" step="1" value="83" data-fin><div class="ends" aria-hidden="true"><span>40%</span><span>95%</span></div>
  <label for="m">Minutes one takes you <output for="m" data-m>6</output></label><input id="m" type="range" min="2" max="15" step="1" value="6" data-min><div class="ends" aria-hidden="true"><span>2</span><span>15</span></div></div>
  <div class="bill" aria-live="polite"><p class="tot"><b data-cost></b><span>a month</span></p><div class="split" data-split aria-hidden="true"><i></i><i></i><i></i></div><dl><div><dt>Free each month</dt><dd data-free></dd></div><div><dt>Paid, ₹4 each</dt><dd data-paid></dd></div><div><dt>Passed to you, free</dt><dd data-pass></dd></div><div class="tm"><dt>Your time back</dt><dd data-time></dd></div></dl><a class="b1" href="${at("start")}">Start with 200 free</a></div></div></section>
<section class="faqs"><div class="w one"><h2>Before you ask him</h2><div class="faq">${([["Is there a contract?", "No. Turn him off on any day and you pay for what was finished up to then."], ["What counts as finished?", "The customer got an answer and did not write again about it for two days. If they do, that conversation is free."], ["Will he say he is a person?", "Never. Ask him on the call page and hear what he says."], ["What if he gets something wrong?", "Press 'that is wrong' on the reply. He writes to the customer, says sorry, and shows you the line that misled him."], ["Does it cost more for a bigger team?", "No. Invite everyone who answers customers."]]).map(([q, a], i) => `<details name="faq" ${i ? "" : "open"}><summary>${q}<i></i></summary><p>${a}</p></details>`).join("")}</div></div></section>`,
  },
  {
    path: "start",
    title: "Set him up",
    html: `
<section class="w bld" data-build><form class="bf" data-form><h1>Put Neel on your site</h1>
  <div class="two"><label class="f"><span>Your shop's name</span><input name="shop" maxlength="28" value="Lantern Lane" autocomplete="organization"></label><fieldset class="f"><legend>Colour</legend><div class="sws">${[["#14503f", "Pine"], ["#1f3fae", "Ink blue"], ["#a5341f", "Brick"], ["#17181a", "Black"]].map(([c, n], i) => `<label style="--c:${c}"><input type="radio" name="colour" value="${c}" ${i ? "" : "checked"}><i></i><span class="vh">${n}</span></label>`).join("")}</div></fieldset></div>
  <fieldset class="f gre"><legend>His first line</legend>${["hi1", "hi2", "hi3"].map((k, i) => `<label><input type="radio" name="hi" value="${k}" ${i ? "" : "checked"}><span>${lines[k][1][0]}</span><button type="button" class="rb" data-hi="${k}" aria-label="Hear this line">${play}</button></label>`).join("")}</fieldset>
  <div class="three"><div class="f"><span>How he talks</span>${tones("t-build")}</div><label class="f"><span>He answers</span><select name="hours"><option value="always">Day and night</option><option value="closed">When closed</option></select></label><label class="f"><span>He sits</span><select name="side"><option value="right">Bottom right</option><option value="left">Bottom left</option></select></label></div>
  <div class="code"><pre tabindex="0" aria-label="Your settings"><code data-code></code></pre><div class="acts"><button type="button" class="b1 ink" data-copy>Copy the settings</button><button type="button" class="b2 dk" data-down>Save as a file</button></div></div><p class="fine">Parley is a concept, so there is no account to open and nothing is created.</p></form>
  <div class="bp"><div class="br"><div class="ub" aria-hidden="true"><i></i><i></i><i></i><span data-url>lanternlane.example</span></div><div class="sh"><div class="shn"><b data-shop>Lantern Lane</b><span aria-hidden="true">Lamps</span><span aria-hidden="true">Care</span></div><img src="/sites/parley/lamp.webp" alt="A reading lamp beside a chair" width="1100" height="733" loading="lazy"></div>
  <div class="wid" data-wid><div class="wh"><img src="${file("face-s.webp")}" width="120" height="120" alt=""><p><b>Neel</b><span data-wsub>Answers in seconds</span></p></div><div class="wl" data-log role="log" aria-label="Preview conversation" tabindex="0"></div>${ask("q-wid", "Try it as a customer", false)}</div></div></div></section>`,
  },
];

const nav = [["try", "Call him"], ["teach", "Teach him"], ["inbox", "Inbox"], ["pricing", "Pricing"]];
const logo = `<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M3 5h24v16H14l-7 6v-6H3z"/><path class="m" d="M8 13h14"/></svg>`;
const data = JSON.stringify({ docs: docs.map(({ id, title, words, page, line, mood, replies }) => ({ id, title, words, page, line, mood, replies: replies.map((r) => r[0]) })), unsure: unsure.map((r) => r[0]), studio: studio.map(({ reply, ...s }) => ({ ...s, text: reply[0] })), chat: chat.map(([id, m, mood, r]) => [id, m, mood, r[0]]), common: [...facts.map(([id, , m, r]) => [id, m, "talk", r[0], 1]), ...common.map(([id, m, mood, r, fact]) => [id, m, mood, r[0], fact ?? 0])], quiz: facts.map((f) => f[1]), lines: Object.fromEntries(Object.entries(lines).map(([k, [m, r]]) => [k, [m, r[0]]])) }).replace(/</g, "\\u003c");

export const parley: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="pl" data-page="${path || "home"}"><script type="application/json" data-words>${data}</script>
  <header class="nv"><div class="w"><a class="lg" href="${at()}" aria-label="Parley home">${logo}<span>Parley</span></a><button type="button" class="mb" data-menu aria-expanded="false" aria-controls="pl-nav"><span class="vh">Menu</span><i></i><i></i></button><nav id="pl-nav" aria-label="Parley">${nav.map(([p, l]) => `<a href="${at(p)}" ${p === path ? 'aria-current="page"' : ""}>${l}</a>`).join("")}<a class="b1" href="${at("start")}" ${path === "start" ? 'aria-current="page"' : ""}>Set him up</a></nav></div></header>
  <div class="mainy">${html}</div>
  <footer class="ft"><div class="w"><a class="word" href="${at()}" aria-label="Parley home">Parley</a><nav aria-label="Footer, Parley">${[...nav, ["start", "Set him up"]].map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><p>A concept by Tevanza. Parley, Lantern Lane and everyone here are invented, and no AI service is connected. Neel's figure is from Microsoft Rocketbox (MIT), his voice was made with Kokoro (Apache 2.0), and the room is by Poly Haven (CC0). <a href="/sites/parley/licences.txt">Licences</a></p></div></footer>
</div>`,
};
