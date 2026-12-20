import type { Site } from "./types";

const steps=[
  ["Tell us a little","Choose how you’d like to talk. You can leave the topic open until you meet."],
  ["Meet someone","Start with a free 15-minute call. Ask questions and see how it feels to talk together."],
  ["Set your pace","Book 50-minute sessions weekly, fortnightly or when you need one."],
];
const topics=[
  ["Anxiety","The thoughts that go round and round when you’d rather be asleep."],
  ["Burnout","Work, boundaries and what it would take to get Sundays back."],
  ["Grief","The small, everyday moments when you miss someone. There’s no deadline."],
  ["Relationships","The conversations you keep having, and the ones you keep putting off. Come alone or together."],
  ["Young people","A place for ages 13 to 18 to talk about growing up, with space for parents too."],
];
const fees=[
  ["Online","₹1,200","per session",["Video, phone or chat","Evenings and weekends","Reschedule free up to 12 hours ahead"]],
  ["Four sessions","₹4,200","save ₹600 online",["Same counsellor each time","Notes after every session","Use within three months"]],
  ["In person","₹1,600","per session",["Private room with a side entrance","Tea, tissues and good chairs","Ground-floor access"]],
] as const;
const questions=[
  ["What can I say on the first call?","You can ask how sessions work, talk about what brought you here or simply say you’re unsure where to start."],
  ["Who will know I came?","You can ask your counsellor to explain confidentiality, how records are handled and any limits before you share anything."],
  ["What if we don’t click?","You can ask to meet someone else. Finding a person you feel comfortable with can take more than one conversation."],
  ["Is this for emergencies?","Kindroom is a fictional practice and cannot provide crisis support. If someone is in immediate danger, contact your local emergency services."],
];
const logo=`<a href="#top" class="kr-logo"><svg viewBox="0 0 46 46" aria-hidden="true"><path fill="currentColor" d="M23 9a10 10 0 0 1 17 10 10 10 0 0 1-9 17 10 10 0 0 1-17 0A10 10 0 0 1 6 19 10 10 0 0 1 23 9Z"/><path d="M15 23q8 13 16 0" fill="none" stroke="#ffdfae" stroke-width="3" stroke-linecap="round"/></svg>Kindroom</a>`;
const button=(id:string,s:string)=>`<a class="kr-btn" href="#${id}">${s} <span>↗</span></a>`;
const tag=(s:string)=>`<small>${s}</small>`;
const html=`<div class="kr">
  <header class="kr-head">${logo}
    <button class="kr-menu" type="button" aria-expanded="false" aria-controls="kr-nav">Menu</button>
    <nav id="kr-nav" aria-label="Kindroom"><a href="#start">How it works</a><a href="#support">Support</a><a href="#fees">Fees</a><a href="#questions">FAQs</a></nav>
    ${button("hello","Say hello")}
  </header>
  <section class="kr-walk" aria-label="Step into Kindroom">
    <div class="kr-screen">
      <div class="kr-canvas" role="img" aria-label="Two violet armchairs beside an arched window with tea on a small oak table">
        <img src="/sites/kindroom/room.webp" alt="" fetchpriority="high">
      </div>
      <div class="kr-copy">
        ${tag("Online & in person · 7 days a week")}
        <h1>A quiet place<br>to say the<br><em>loud</em> things.</h1>
        <p>Talk to a counsellor from home, or settle into one of our very good chairs.</p>
        <div>${button("hello","Plan a first call")}<a href="#start">How it works ↓</a></div>
      </div>
      <div class="kr-enter"><a href="#seat">Scroll to step inside <span>↓</span></a><a href="#start">Skip tour</a></div>
      <div class="kr-settle"><div><h2>Take a seat.</h2><p>We can start with a free 15-minute call.</p></div>${button("start","See how it works")}</div>
    </div>
    <div id="seat" aria-hidden="true"></div>
  </section>
  <section class="kr-wrap kr-steps" id="start">
    ${tag("How it works")}<h2>Three small <em>steps.</em></h2>
    <div class="kr-grid">${steps.map(([name,p],i)=>`<article><span>0${i+1}</span><h3>${name}</h3><p>${p}</p></article>`).join("")}</div>
  </section>
  <section id="support" class="kr-soft"><div class="kr-wrap kr-pair">
    <figure><img src="/sites/kindroom/inside.webp" width="1200" height="760" alt="A closer look at the chairs in Kindroom" loading="lazy"></figure>
    <div>${tag("What we talk about")}<h2>Start <em>anywhere.</em></h2>
      <div class="kr-tags">${topics.map(([n],i)=>`<button data-topic="${i}" aria-pressed="${!i}">${n}</button>`).join("")}</div>
      <div aria-live="polite">${topics.map(([,text],i)=>`<p data-description ${i?"hidden":""}>${text}</p>`).join("")}</div>
      ${button("hello","Plan a conversation")}
    </div>
  </div></section>
  <section id="fees" class="kr-wrap">${tag("50-minute sessions")}<h2>Clear <em>fees.</em></h2>
    <div class="kr-grid">${fees.map(([name,price,unit,list],i)=>`<article><h3>${name}</h3>
      <strong>${price}</strong> ${unit}<ul>${list.map(s=>`<li>${s}</li>`).join("")}</ul>
      <a class="kr-btn" data-plan="${i}" href="#hello">Choose ${name.toLowerCase()} <span>↗</span></a></article>`).join("")}</div>
      <p>Ask about reduced-fee places on your first call.</p>
  </section>
  <section id="questions" class="kr-wrap kr-pair"><h2>Things people <em>wonder.</em></h2>
    <div>${questions.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
  </section>
  <section id="hello"><div class="kr-wrap kr-pair">
    <div>${tag("A free 15-minute introduction")}<h2>Just say <em>hello.</em></h2><p>Try making a plan for your first call. This demo keeps your choices on this page and doesn’t book a session.</p></div>
    <form>
      <label>Session option<select name="plan">${fees.map(([name,price])=>`<option>${name} · ${price}</option>`).join("")}</select></label>
      <label>I’d like to talk about<select name="topic"><option>I’m not sure yet</option>${topics.map(([name])=>`<option>${name}</option>`).join("")}</select></label>
      <button class="kr-btn" type="submit">Preview my plan <span>↗</span></button>
    </form>
    <div class="kr-review" hidden><h3 tabindex="-1">Your first call</h3><p></p><p>A question to bring along — “What would our first session look like?”</p><button class="kr-btn" type="button">Edit choices</button></div>
  </div></section>
  <footer>${logo}<span>Fictional therapy practice · A Tevanza concept</span><a href="#top">Back to top ↑</a></footer>
</div>`;

export const kindroom:Site={pages:[{path:"",title:"Kindroom",html}],shell:page=>page.html};
