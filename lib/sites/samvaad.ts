import { groups, langs, letters, meanings, scenes } from "./samvaad-words";
import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/samvaad/${page && `${page}/`}`;
const ic = (d: string) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const go = ic("M5 12h14M13 6l6 6-6 6");
const ear = ic("M4 10v4h4l5 4V6L8 10H4zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11");
const mic = ic("M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21");
const pic = (name: string, alt: string, cls = "", sizes = "100vw") => `<img class="${cls}" src="/sites/samvaad/${name}.webp" srcset="/sites/samvaad/${name}-s.webp 800w, /sites/samvaad/${name}.webp 1600w" sizes="${sizes}" alt="${alt}" loading="lazy" decoding="async">`;
const first = langs[1];
const line = (id: string) => first.say[meanings.findIndex((m) => m[0] === id)];
/** A phrase that follows the chosen language. */
const live = (id: string) => `<span data-live="${id}"><b class="own" lang="${first.id}">${line(id)[0]}</b><span class="rom">${line(id)[1]}</span></span>`;
const pickers = (attr: string) => langs.map((l) => `<button type="button" ${attr}="${l.id}" aria-pressed="${l === first}"><b lang="${l.id}">${l.own}</b><span>${l.name}</span></button>`).join("");
const table = `<div class="tbl"><table><caption class="vh">Groups</caption><thead><tr><th scope="col">Group</th><th scope="col">Days</th><th scope="col">Time</th><th scope="col">Teacher</th><th scope="col">Where</th><th scope="col">Places</th><th scope="col"><span class="vh">Reserve</span></th></tr></thead><tbody data-groups></tbody></table></div>`;

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="hero"><div class="hp"><img src="/sites/samvaad/chai.webp" srcset="/sites/samvaad/chai-s.webp 800w, /sites/samvaad/chai.webp 2000w" sizes="(min-width: 64rem) 60vw, 100vw" alt="One man hands another a glass of tea" fetchpriority="high"></div>
  <div class="w hg"><div class="ht"><h1 aria-label="Say it like home"><span aria-hidden="true" data-in>Say it</span><span aria-hidden="true" data-in>like <i data-home lang="kn">${first.home[0]}</i></span></h1><p class="lead" data-in><span data-homeline>In Kannada, home is <em>mane</em>.</span> Learn the language your street speaks, in a group of six, in ten weeks.</p><div class="acts" data-in><a class="b1" href="${at("classes")}">Find a class ${go}</a><a class="b2" href="${at("talk")}">Try a conversation</a></div></div>
  <div class="bub say" data-hero><p class="own" data-hown lang="kn">${line("tea")[0]}</p><p class="rom" data-hrom>${line("tea")[1]}</p><p class="eng" data-heng>One tea, please</p><div><button type="button" class="rd" data-hplay aria-label="Listen">${ear}</button><button type="button" class="tx" data-hnext>Next phrase</button></div></div></div>
  <div class="strip"><div class="w" role="group" aria-label="Choose your language">${pickers("data-pick")}</div></div></section>
<section class="cream one"><div class="w"><div class="hd"><h2>Try it before you pay</h2><p>Four tools, all free, all in the language you picked above.</p></div>
  <div class="bento"><div class="namec"><label for="nm">Type your name and read it in nine languages</label><input id="nm" data-name type="text" maxlength="18" autocomplete="given-name" spellcheck="false" value="Asha"><ul data-names class="nine"></ul></div>
  <ul class="tools"><li><a href="${at("talk")}">${pic("auto", "", "", "12rem")}<span><b>Talk your way out of it</b>Buy tea, argue with an auto, meet the neighbours.</span>${go}</a></li><li><a href="${at("write")}"><em class="glyph" data-glyph lang="kn">ಕ</em><span><b>Trace your first letters</b>Eight letters, one finger, an honest score.</span>${go}</a></li><li><a href="${at("level")}"><em class="glyph q">8</em><span><b>Check your level</b>Eight questions, then the group that fits.</span>${go}</a></li><li><a href="${at("phrases")}"><em class="glyph s">14</em><span><b>Carry the phrasebook</b>Listen, say it back, print a pocket card.</span>${go}</a></li></ul></div></div></section>
<section class="blue one"><div class="w"><div class="hd"><h2>Ten weeks, out loud</h2><p>Talking comes first. Grammar turns up once you need it.</p></div>
  <ol class="weeks"><li>${pic("kettles", "Two steel kettles over an open flame", "", "(min-width: 48rem) 33vw, 100vw")}<div class="bub">${live("tea")}</div><h3>Hour one</h3><p>Order tea, ask the price, say thank you.</p></li><li>${pic("books", "Hands turning the pages of a picture book", "", "(min-width: 48rem) 33vw, 100vw")}<div class="bub">${live("little")}</div><h3>Week four</h3><p>Tell a short story with the wrong endings.</p></li><li>${pic("road", "A yellow auto on a hazy road", "", "(min-width: 48rem) 33vw, 100vw")}<div class="bub">${live("less")}</div><h3>Week ten</h3><p>Argue, politely, with an auto driver.</p></li></ol></div></section>
<section class="coral one"><div class="w room"><div><h2>Six people and a kettle</h2><p class="lead">Groups stop at six, so everybody talks in every class. Nobody hides and nobody minds your endings.</p><dl><div><dt>10 weeks</dt><dd>twice a week, or one long weekend morning</dd></div><div><dt>₹6,400</dt><dd>for the whole course, tea included</dd></div><div><dt>First class free</dt><dd>sit in, then decide</dd></div></dl></div>
  <svg class="desk" viewBox="0 0 560 560" role="img" aria-label="A round table with six learners, one teacher and a kettle"><circle class="top" cx="280" cy="280" r="150"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = (i / 7) * Math.PI * 2 - Math.PI / 2, x = Math.round(280 + Math.cos(a) * 222), y = Math.round(280 + Math.sin(a) * 222); return `<g class="seat${i ? "" : " t"}" data-seat="${i}"><circle cx="${x}" cy="${y}" r="46"/><text x="${x}" y="${y + 14}" text-anchor="middle">${["ನ", "अ", "அ", "అ", "অ", "അ", "ਅ"][i]}</text></g>`; }).join("")}<g class="ket"><path d="M232 262h96l16 78H216zM248 262c0-20 64-20 64 0M268 246h24M344 282l34-22 8 10-36 46M226 268c-44-50 8-84 54-84s98 34 54 84"/></g></svg></div></section>
<section class="cream one"><div class="w"><div class="hd"><h2><span data-gname>Kannada</span> groups</h2><a class="ln" href="${at("classes")}">See all nine languages ${go}</a></div>${table}
  <div class="ask"><p class="big">Not sure where you fit?</p><a class="b1 ink" href="${at("level")}">Check your level ${go}</a></div></div></section>`,
  },
  {
    path: "phrases",
    title: "Phrasebook",
    html: `
<section class="blue top"><div class="w hd"><h1>Fourteen phrases that carry a day</h1><p class="lead">Listen, say it back, and star the ones you need. Your starred phrases print on one pocket card.</p></div><div class="strip"><div class="w" role="group" aria-label="Choose your language">${pickers("data-pick")}</div></div></section>
<section class="cream book"><div class="w bk"><div><div class="bar"><label class="find"><span class="vh">Search phrases</span><input type="search" data-find placeholder="Search in English"></label><div class="tabs" role="group" aria-label="Show">${["All", "Meeting", "Market", "Street", "Family", "Starred"].map((t, i) => `<button type="button" data-tab="${t}" aria-pressed="${!i}">${t}</button>`).join("")}</div></div><ul class="lines" data-lines></ul><p class="none" data-none hidden>Nothing here yet. Star a phrase, or search for another word.</p></div>
  <aside class="mirror" aria-live="polite"><p class="own" data-mown></p><p class="rom" data-mrom></p><p class="eng" data-meng></p><div class="mb"><button type="button" class="b1" data-mplay>${ear} Listen</button><button type="button" class="b2 k" data-mslow>Slowly</button><button type="button" class="b2 k" data-mic>${mic} <span>Say it back</span></button></div><p class="heard" data-heard></p><audio data-take controls hidden></audio><button type="button" class="ln pr" data-print>Print my pocket card ${go}</button></aside></div>
  <div class="card" data-card aria-hidden="true"></div></section>`,
  },
  {
    path: "talk",
    title: "Talk",
    html: `
<section class="talk"><div class="stage">${scenes.map((s, i) => `<img data-pic="${s.id}" ${i ? "hidden" : ""} src="/sites/samvaad/${s.id}.webp" alt="">`).join("")}<div class="st"><h1>Say the right thing</h1><p>Someone is talking to you. Choose what to answer, in <span data-lname>Kannada</span>.</p><div class="scs" role="group" aria-label="Choose a scene">${scenes.map((s, i) => `<button type="button" data-scene="${i}" aria-pressed="${!i}">${s.title}</button>`).join("")}</div></div></div>
  <div class="chat"><div class="ch"><p data-place></p><label class="sw"><input type="checkbox" data-eng checked><span>Show English</span></label></div><div class="feed" data-feed role="log" aria-label="Conversation" tabindex="0"></div><div class="opts" data-opts role="group" aria-label="Your answer"></div></div></section>`,
  },
  {
    path: "write",
    title: "Write",
    html: `
<section class="gold top"><div class="w wn"><h1>Your name, nine ways</h1><label class="field"><span>Your name in English letters</span><input data-name type="text" maxlength="18" autocomplete="given-name" spellcheck="false" value="Asha"></label><p>A first guess from the sound. Double a vowel to stretch it, as in Raahul. Press any one to copy it.</p><ul data-names class="nine huge"></ul><p class="vh" role="status" data-copied></p></div></section>
<section class="cream trace"><div class="w tr"><div class="tt"><h2>Trace a <span data-lname>Kannada</span> letter</h2><p>Draw over the pale shape with a finger or the mouse. We measure how much of it you covered and how far you strayed.</p><div class="ltrs" data-letters role="group" aria-label="Choose a letter">${letters.map(([r], i) => `<button type="button" data-letter="${i}" aria-pressed="${i === 2}"><b></b><span>${r}</span></button>`).join("")}</div><div class="acts"><button type="button" class="b1 ink" data-check>Check my letter</button><button type="button" class="b2 k" data-clear>Clear</button></div><p class="verdict" role="status" data-verdict></p></div>
  <div class="slate"><canvas data-slate width="720" height="720" aria-label="Writing surface" role="img"></canvas></div></div></section>`,
  },
  {
    path: "level",
    title: "Level check",
    html: `
<section class="blue quiz"><div class="w"><div class="qh"><h1>Check your <span data-lname>Kannada</span></h1><p data-qn>Question 1 of 8</p></div><div class="prog" aria-hidden="true"><i data-prog></i></div><div data-quiz class="qz" aria-live="polite"></div></div><div class="strip"><div class="w" role="group" aria-label="Choose your language">${pickers("data-pick")}</div></div></section>`,
  },
  {
    path: "classes",
    title: "Classes",
    html: `
<section class="cream find"><div class="w"><div class="hd"><h1>Find your six</h1><p class="lead">Ten weeks, ₹6,400, and the first class is free. The room is in Indiranagar, Bengaluru.</p></div>
  <form class="flt" data-filter><label><span>Language</span><select name="lang">${langs.map((l) => `<option value="${l.id}" ${l === first ? "selected" : ""}>${l.name}</option>`).join("")}<option value="">All nine</option></select></label><label><span>Level</span><select name="level"><option value="">Any level</option><option>Beginner</option><option>Improver</option></select></label><label><span>When</span><select name="when"><option value="">Any time</option><option value="early">Before work</option><option value="eve">Weekday evenings</option><option value="end">Weekends</option></select></label><label><span>Where</span><select name="where"><option value="">Anywhere</option><option value="Room">In the room</option><option value="Online">Online</option></select></label></form>
  <p class="count" role="status" data-count></p>${table}<div class="none" data-nogroup hidden><p>No group fits all four. Change the time first, since that helps most often.</p><button type="button" class="b1 ink" data-reset>Show every group</button></div></div>
  <dialog class="dlg" data-dlg aria-labelledby="dt"><form data-book novalidate><button type="button" class="x" data-close aria-label="Close">${ic("M6 6l12 12M18 6L6 18")}</button><h2 id="dt" data-dt></h2><p data-dd></p><label><span>Your name</span><input name="name" required autocomplete="name"></label><label><span>Email</span><input name="email" type="email" required autocomplete="email"></label><fieldset><legend>Because of</legend>${["Work", "Family", "Love", "Curiosity"].map((r, i) => `<label><input type="radio" name="why" value="${r}" ${i ? "" : "checked"}><span>${r}</span></label>`).join("")}</fieldset><p class="err" role="alert" data-err></p><button class="b1" type="submit">Reserve my free class</button></form><div data-done hidden></div></dialog></section>`,
  },
];

const nav = [["phrases", "Phrasebook"], ["talk", "Talk"], ["write", "Write"], ["level", "Level check"], ["classes", "Classes"]];
const words = JSON.stringify({ meanings, langs, groups, scenes, letters }).replace(/</g, "\\u003c");
const mark = `<svg viewBox="0 0 34 30" aria-hidden="true"><path d="M5 2h24a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H15l-8 6v-6H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3z"/><path class="l" d="M8 8.500h18M17 8.500V18M17 13.500c-6-3-9 4-3 4.500"/></svg>`;

export const samvaad: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="sv" data-page="${path || "home"}"><script type="application/json" data-words>${words}</script>
  <header class="nv"><div class="w"><a class="lg" href="${at()}" aria-label="Samvaad home">${mark}<span>Samvaad</span></a><nav id="sv-nav" aria-label="Samvaad">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><div class="pk"><button type="button" class="lb" data-langs aria-expanded="false" aria-controls="sv-langs"><b data-lown lang="kn">${first.own}</b><span data-lname>${first.name}</span>${ic("M7 10l5 5 5-5")}</button><div id="sv-langs" class="pop" hidden>${pickers("data-pick")}</div></div><button type="button" class="mn" data-menu aria-expanded="false" aria-controls="sv-nav" aria-label="Menu">${ic("M4 8h16M4 16h16")}</button></div></header>
  ${html}
  <footer class="ft"><div class="w"><p class="bye" aria-hidden="true"><b class="own" data-fbye lang="kn">${line("bye")[0]}</b><span>See you tomorrow</span></p><div class="fl"><a class="word" href="${at()}" aria-label="Samvaad home">Samvaad</a><nav aria-label="Footer, Samvaad">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav></div><p class="small">Concept design by Tevanza. A fictional school with invented teachers, groups and prices. Photographs from Unsplash through Wikimedia Commons, CC0. Script typeface: Anek, by Ek Type.</p></div></footer>
</div>`,
};
