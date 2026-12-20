import type { Site, SitePage } from "./types";

const at = (path = "") => "/templates/cover-drive/" + (path ? path + "/" : "");
const art = "/sites/cover-drive/";
const links = [["", "Academy"], ["programmes", "Programmes"], ["nets", "Timetable"], ["shots", "Shot guide"]];
const groups = [
  { name: "First bat", age: "8–10", price: "6,500", kit: "ball", focus: "Grip & balance", sessions: "Two sessions a week", extras: ["Loan bat and pads", "End-of-term progress card"], body: "Start with a soft ball and short games. Learn to hold the bat, meet the ball under your eyes and call for a run with a partner." },
  { name: "Development", age: "11–14", price: "11,000", kit: "bat", focus: "Reading the game", sessions: "Three sessions a week", extras: ["Saturday match", "Academy training shirt"], body: "Face pace and spin in the nets, practise running between the wickets, then put those decisions to work in a Saturday match." },
  { name: "Squad", age: "15–18", price: "16,000", kit: "stumps", focus: "Match preparation", sessions: "Five sessions a week", extras: ["Individual video review", "Away travel included"], body: "Train for a role in the XI. Work through field settings, bowling plans and the last few overs of a chase. Entry is by trial." },
];
const nets = [
  ["Monday", "First bat", "Development · Batting", "Squad · Spin"],
  ["Wednesday", "Fielding for all", "Development · Pace", "Squad · Batting"],
  ["Friday", "First bat", "Keepers only", "Squad · Fitness"],
  ["Saturday", "Match day", "Match day", "Tea"],
];
const times = ["4:00 pm","5:30 pm","7:00 pm"];
const shots = [
  ["Cover drive", "Full, outside off", "Step towards the pitch of the ball. Bring the bat down straight and let the face guide it between cover and mid-off.", "Through cover", "M200 268 Q255 180 337 91"],
  ["Straight drive", "Full, on the stumps", "Get your head over your front knee. Show the full face of the bat and send the ball back past the bowler.", "Past the bowler", "M200 268 Q208 142 218 27"],
  ["Pull shot", "Short, around waist height", "Shift onto the back foot. Turn your shoulders and roll your wrists through contact to keep the ball down.", "Towards square leg", "M200 268 Q118 259 28 235"],
];
const arrow = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>`;
const logo = `<a class="cd-logo" href="${at()}" aria-label="Cover Drive home"><svg viewBox="0 0 56 48" fill="currentColor" aria-hidden="true"><path d="M5 4h46v20Q51 38 28 46 5 38 5 24z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 11h23l-4 6H20v7h8l-3 6h-8l-3-4zm25 1 4 6-10 16-8 3z"/></svg>Cover Drive</a>`;
const button = (path: string, name: string, query = "") => `<a class="cd-btn" href="${at(path)}${query}">${name} ${arrow}</a>`;
const label = (s: string) => `<p class="cd-label">${s}</p>`;
const title = (k: string, h: string, copy: string) => `<div class="cd-title cd-wrap">${label(k)}<h1>${h}</h1><p>${copy}</p></div>`;
const equipment = (name: string) => `<img src="${art}${name}.webp" loading="lazy" alt="" width="640" height="640">`;
const cards = (full = false) => `<div class="cd-cards">${groups.map((g,i) => `<article id="group-${i}">
  <div class="cd-kit"><span>0${i+1}</span>${equipment(g.kit)}</div>
  <div class="cd-card-body"><small>Ages ${g.age}</small><h3>${g.name}</h3><p>${g.body}</p>
  ${full ? `<ul>${[g.sessions,...g.extras].map(s=>`<li>${s}</li>`).join("")}</ul><strong>₹${g.price} <small>/ 12 weeks</small></strong>` : ""}
  ${button(full?"trial":"programmes",full?"Try this group":g.focus,full?"?group="+i:"#group-"+i)}</div>
</article>`).join("")}</div>`;
const field = `<div class="cd-field">
  <svg viewBox="0 0 400 400" role="img" aria-label="Cricket field seen from above, with the selected shot path">
    <defs><pattern id="cd-stripe" width="400" height="64" patternUnits="userSpaceOnUse"><rect width="400" height="64" fill="#24614c"/><rect width="400" height="32" fill="#296950"/></pattern></defs>
    <circle cx="200" cy="200" r="192" fill="url(#cd-stripe)" stroke="#f4efd8" stroke-width="2"/>
    <rect x="116" y="61" width="168" height="278" rx="84" fill="none" stroke="white" stroke-opacity=".55" stroke-dasharray="4 5"/>
    <rect x="181" y="106" width="38" height="188" fill="#d7b987"/>
    <path stroke="white" stroke-width="2" d="M176 124h48M176 276h48M184 113h32M184 287h32"/>
    <g fill="#fffcdf" text-anchor="middle" font-size="10"><text x="101" y="201">LEG</text><text x="300" y="201">OFF</text><text x="200" y="320">BATTER</text></g>
    <path data-line d="${shots[0][4]}" stroke="#e0ff66" stroke-width="3" fill="none" stroke-dasharray="6 4"/>
    <circle data-ball cx="337" cy="91" r="8" fill="#db392c" stroke="white" stroke-width="2"/>
    <circle cx="200" cy="268" r="5" fill="#142e25"/>
  </svg>
</div>`;
const lab = `<section class="cd-lab"><div class="cd-wrap">${field}<div>
  ${label("Right-handed batter")}<h2>Find the gap.</h2>
  <div class="cd-choices">${shots.map(([name,,,,line],i)=>`<button type="button" data-shot="${i}" data-path="${line}" aria-pressed="${!i}">${name}</button>`).join("")}</div>
  <div aria-live="polite">${shots.map(([,length,copy,zone],i)=>`<div data-copy="${i}" ${i?"hidden":""}><small>${length}</small><p>${copy}</p><strong>Target · ${zone}</strong></div>`).join("")}</div>
  <button type="button" data-replay>Replay shot ↻</button>
</div></div></section>`;

const pages: SitePage[] = [
  { path: "", title: "Academy", html: `
    <section class="cd-hero"><div class="cd-wrap">
      <div class="cd-text">${label("Cricket academy &nbsp; / &nbsp; Ages 8–18")}
        <h1><span>Head still.</span> <span>Elbow <em>high.</em></span></h1>
        <p>Twelve practice lanes, a full-size ground and a coach in your corner. Come down for your first 45 minutes in the nets.</p>
        <div class="cd-actions">${button("trial","Book a trial net")}<a href="${at("programmes")}">Our programmes</a></div>
      </div>
      <div class="cd-display">
        <svg class="cd-rings" aria-hidden="true" viewBox="0 0 600 600">
          <circle cx="300" cy="300" r="266" fill="#d7fa60"/><circle cx="300" cy="300" r="287" stroke="#d7fa60" stroke-opacity=".6" fill="none" stroke-dasharray="1 8" stroke-width="4"/>
          <path d="M30 330Q230 190 540 220M70 414Q400 255 550 270" fill="none" stroke="#efffa9" stroke-width="2"/>
        </svg>
        <div data-kit role="img" aria-label="A willow cricket bat, red leather ball and three stumps with bails"><img alt="" fetchpriority="high" src="${art}kit.webp"></div>
        <button class="cd-play" type="button" data-play hidden>Play a delivery <span>↗</span></button>
      </div>
    </div></section>
    <div class="cd-score">${[["12","Net lanes"],["03","Age groups"],["45","Minute trial"],["12","Week term"]].map(([v,k])=>`<div><b>${v}</b><small>${k}</small></div>`).join("")}</div>
    <section class="cd-section cd-wrap">${label("Training pathways")}<h2>Start where you are.</h2>${cards()}</section>
    <section class="cd-feature"><div class="cd-wrap">${field}<div>${label("The shot guide")}<h2>One field.<br>Three shots.</h2><p>Pick a delivery and follow the ball from the crease to the boundary.</p>${button("shots","Explore the shots")}</div></div></section>` },
  { path:"programmes", title:"Programmes", html: title("01 / Programmes","Your next innings.","Choose a 12-week programme by age. A trial net helps the coach find the right group.") +
    `<section class="cd-wrap cd-programmes">${cards(true)}
    <div class="cd-row"><h2>Plan your week.</h2>${button("nets","See the timetable")}</div></section>` },
  { path:"nets", title:"Timetable", html: title("02 / Weekly nets","Order of play.","Browse open practice slots and Saturday fixtures. Squad members arrange additional sessions with their coach.") +
    `<section class="cd-wrap cd-nets"><div class="cd-choices" aria-label="Filter sessions">${["All sessions",...groups.map(g=>g.name),"Keepers"].map((n,i)=>`<button type="button" data-filter="${n}" aria-pressed="${i===0}">${n}</button>`).join("")}</div>
    <div class="cd-times"><small>Day</small>${times.map(t=>`<small>${t}</small>`).join("")}</div>
    ${nets.map(([day,...slots])=>`<section data-day><h3>${day}</h3>${slots.map((session,i)=>`<div data-session="${session}"><small>${times[i]}</small>${session}</div>`).join("")}</section>`).join("")}
    <p aria-live="polite" data-count></p></section>` },
  { path:"shots", title:"Shot guide", html: title("03 / Technique","Read the ball.","Compare three shots from the same right-handed stance. Select a shot to see the target change.") + lab },
  { path:"trial", title:"Trial net", html: `<section class="cd-wrap cd-trial"><div>${label("04 / Trial net")}<h1>One net.<br>No pressure.</h1>
    <p>Spend 45 minutes with a coach. We’ll lend you a bat and pads. A parent or guardian can use this planner to try a sample session.</p>
    <ol><li>10 min · Warm-up and grip</li><li>25 min · Batting, bowling or keeping</li><li>10 min · Feedback and next steps</li></ol></div>
    <form><h2>Plan a trial</h2><label>Player’s age group<select name="group">${groups.map(g=>`<option>${g.name} · Ages ${g.age}</option>`).join("")}</select></label>
    <fieldset><legend>What would you like to try?</legend>${["Batting","Bowling","Keeping","Not sure"].map((r,i)=>`<label><input type="radio" name="role" value="${r}" ${i?"":"checked"}><span>${r}</span></label>`).join("")}</fieldset>
    <label>Sample trial slot<select name="slot">${nets.slice(0,3).map(([day])=>`<option>${day} · 4:00 pm</option><option>${day} · 5:30 pm</option>`).join("")}</select></label>
    <button class="cd-btn" type="submit">Review trial ${arrow}</button><p>Demo only. No personal data is collected or appointment reserved.</p></form>
    <div class="cd-review" hidden><h2 tabindex="-1">Your trial plan</h2><p></p><p>Bring a water bottle and trainers. A parent or guardian should come along.</p><button class="cd-btn" type="button">Edit plan ${arrow}</button><p>Sample plan only. No slot has been booked.</p></div></section>` },
];

export const coverDrive: Site = {
  pages,
  shell: ({path,html}) => `<div class="cd">
    <header class="cd-head"><div class="cd-wrap">${logo}<nav id="cd-nav" aria-label="Cover Drive">${links.map(([p,n])=>`<a href="${at(p)}">${n}</a>`).join("")}</nav>
    ${button("trial","Trial net")}<button class="cd-menu" type="button" aria-expanded="false" aria-controls="cd-nav">Menu</button></div></header>
    ${html}
    <footer class="cd-foot"><div class="cd-wrap">
      ${path==="trial"?"":`<div class="cd-row"><h2>Take your guard.</h2>${button("trial","Book a trial net")}</div>`}
      <div class="cd-row">${logo}<p>Fictional cricket academy · A Tevanza concept</p><a href="#top">Back to top ↑</a></div></div></footer>
  </div>`,
};
