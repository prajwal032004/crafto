import type { Site, SitePage } from "./types";

const at = (page = "") => "/templates/barkwell-vets/" + (page ? page + "/" : "");
const photos = {
  corgi: "A corgi puppy with enormous ears against tangerine orange",
  cat: "A black and white cat peeking over a ledge",
  beagle: "A beagle with its tongue out",
  rabbit: "White rabbit in the grass",
  pug: "A curious pug against yellow",
  tabby: "Ginger tabby looking up",
  collie: "Border collie on the beach",
  retriever: "Golden retriever with a big grin",
  terrier: "A black and tan terrier against pink",
};
type Photo = keyof typeof photos;
const photo = (id: Photo, eager = false) =>
  `<img src="/sites/barkwell-vets/${id}.webp" alt="${photos[id]}" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
const paw = `<svg aria-hidden="true" viewBox="0 0 48 48" fill="currentColor"><ellipse cx="7" cy="19" rx="5" ry="7" transform="rotate(-25 7 19)"/><ellipse cx="18" cy="10" rx="5.4" ry="8"/><ellipse cx="31" cy="10" rx="5.4" ry="8"/><ellipse cx="41" cy="20" rx="5" ry="7" transform="rotate(25 41 20)"/><path d="M24 20C17 20 6 33 7 39c1 8 12 3 17 3s16 5 17-3c1-6-10-19-17-19Z"/></svg>`;
const arrow = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>`;
const logo = `<a class="bw-logo" href="${at()}" aria-label="Barkwell Vets home">${paw}Barkwell<span>Vets</span></a>`;
const button = (page: string, text: string, query = "") => `<a class="bw-btn" href="${at(page)}${query}">${text} ${arrow}</a>`;
const nav = [["services", "Services"], ["first-visit", "First visit"], ["plans", "Care plans"]];
const services = [
  ["Check-up", "₹600", "A 20-minute visit to talk through changes at home, check weight, teeth and ears, and leave with a written summary."],
  ["Vaccination", "From ₹450", "Bring the last vaccination record. We’ll review it together and write the next date on your pet’s card."],
  ["Dental care", "From ₹2,200", "We start with a look at the teeth and gums. You’ll see a separate estimate for any cleaning or extractions before deciding."],
  ["Surgery", "By estimate", "Meet the team, talk through the procedure and agree on a time for an update. The written estimate breaks out theatre and follow-up costs."],
];
const plans = [
  ["Small paws", 399, "Two check-ups, annual vaccinations and 10% off treatments."],
  ["Best friend", 699, "Everything in Small paws, plus flea and worm care and an annual dental clean."],
  ["Golden years", 999, "Everything in Best friend, plus twice-yearly blood tests and home visits."],
] as const;
const pets = ["Dog", "Cat", "Rabbit", "Bird", "Other"];
const care = `<section class="bw-care bw-wrap">
  <div><p class="bw-kicker">Services &amp; fees</p><h2>Nose to tail.</h2>
  <p>Know what’s included before you arrive. We’ll always ask before adding tests or treatment.</p>
  ${button("book", "Plan a visit")}</div>
  <div>${services.map(([label, price, copy], i) => `<details ${i ? "" : "open"}><summary>${label}<small>${price}</small><i aria-hidden="true"></i></summary><p>${copy}</p><a href="${at("book")}?service=${i}">Choose this visit ${arrow}</a></details>`).join("")}</div>
</section>`;
const visits = [
  ["01", "Before you come", "Tell us what helps your pet settle. We can make the first appointment of the day a little quieter, or arrange a separate entrance.", "collie"],
  ["02", "A little sniff first", "Cats have their own waiting room. Dogs can wait in the car until we call them in. In the exam room there’s time to explore before the check-up.", "tabby"],
  ["03", "Home with a plan", "Leave with a visit summary, a breakdown of the bill and a date for the next catch-up. We’ll send a reminder when it’s close.", "retriever"],
] as const;
const guide = `<section class="bw-guide"><div class="bw-wrap">
  <div class="bw-pictures">${visits.map(([, , , id]) => `<figure>${photo(id)}</figure>`).join("")}</div>
  <div>${visits.map(([n, title, copy, id]) => `<article><figure>${photo(id)}</figure><p class="bw-kicker">First visit / ${n}</p><h2>${title}</h2><p>${copy}</p></article>`).join("")}</div>
</div></section>`;
const intro = (label: string, title: string, body: string, image: Photo) =>
  `<section class="bw-intro bw-wrap"><div><p class="bw-kicker">${label}</p><h1>${title}</h1><p>${body}</p></div><figure>${photo(image, true)}</figure></section>`;
const species = [
  ["Dogs", "For the ones who pull us through the door.", "Floor-level check-ups and a treat jar within reach. If the waiting room gets too busy, we’ll call you in from the car.", "beagle"],
  ["Cats", "A little space from the barking.", "A separate waiting area with raised carrier shelves and a quiet room to explore at their own pace.", "cat"],
  ["Small pets", "Big attention for little noses.", "Tell us who’s visiting when you book. We’ll match rabbits, birds and other small pets with the right appointment.", "rabbit"],
] as const;
const pages: SitePage[] = [
  {
    path: "", title: "Home",
    html: `<section class="bw-hero bw-wrap">
      <div class="bw-copy"><p class="bw-kicker">Neighbourhood vets · Bengaluru</p>
        <h1><span>Good pets.</span> <span>Great vets.<svg viewBox="0 0 460 32" aria-hidden="true"><path d="M8 24Q208 -5 451 17" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round"/></svg></span></h1>
        <p>From first shots to grey whiskers. Gentle care for dogs, cats and small pets, seven days a week.</p>
        <div class="bw-actions">${button("book", "Book a visit")}<a href="${at("services")}">Explore services</a></div>
      </div>
      <div class="bw-portraits">
        <figure class="bw-main">${photo("corgi", true)}</figure>
        <figure class="bw-mini">${photo("cat", true)}</figure>
        <div class="bw-badge" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="bw-ring" d="M60,60m-42,0a42,42 0 1,1 84,0a42,42 0 1,1 -84,0"/></defs><text><textPath href="#bw-ring" textLength="263">OPEN EVERY DAY • OPEN EVERY DAY • </textPath></text></svg>${paw}</div>
        <svg class="bw-lines" aria-hidden="true" viewBox="0 0 100 100"><path d="M72 57 43 16M54 74 9 58M93 48 89 6" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/></svg>
      </div>
    </section>
    <div class="bw-band"><div>${["Separate cat lounge","Free parking","Open daily","Quiet appointments","Small pet care"].map(t => `<span>${paw}${t}</span>`).join("")}</div></div>
    <section class="bw-friends bw-wrap"><p class="bw-kicker">Meet our patients</p><h2>Who’s coming in?</h2>
      <div class="bw-grid">${species.map(([name, title, body, id], i) => `<article><figure>${photo(id)}</figure><h3>${name}</h3><strong>${title}</strong><p>${body}</p><a href="${at("book")}?pet=${i}">Book a visit ${arrow}</a></article>`).join("")}</div>
    </section>${guide}${care}`,
  },
  {
    path: "services", title: "Services",
    html: intro("Our services", "What brings you in?", "A familiar room for routine visits, two theatres for surgery and a quiet spot for the ride home.", "terrier") + care +
      `<section class="bw-note"><h2>Visiting often?</h2><p>Compare the cost of monthly care for one pet or a whole household.</p>${button("plans","Compare care plans")}</section>`,
  },
  {
    path: "first-visit", title: "First visit",
    html: intro("First visit", "Let’s say hello.", "Bring your pet’s records, a favourite treat and all the questions you’ve been saving up.", "pug") + guide +
      `<section class="bw-note"><h2>Ready for the ride?</h2><p>Tap an item to tick it off before you leave.</p><div class="bw-check">${["Appointment details","Vaccination card","Lead or carrier","Favourite blanket"].map(item => `<label><input type="checkbox">${item}</label>`).join("")}</div></section>`,
  },
  {
    path: "plans", title: "Care plans",
    html: intro("Care plans", "A year of good care.", "Choose a plan for each pet. Compare what’s included and see the monthly cost for your household.", "tabby") +
      `<section class="bw-plans bw-wrap"><div class="bw-grid">${plans.map(([name, price, info], i) => `<article><h3>${name}</h3><p>${info}</p><b>₹${price} <small>/ month</small></b>
      <label>Pets on this plan<input type="number" min="0" max="20" step="1" value="${i ? 0 : 1}" data-price="${price}"></label></article>`).join("")}</div>
      <div class="bw-total">Monthly estimate <output aria-live="polite">₹399</output></div></section>`,
  },
  {
    path: "book", title: "Book a visit",
    html: `<section class="bw-book bw-wrap"><div><p class="bw-kicker">Book a visit</p><h1>See you soon.</h1><p>Try a sample appointment. This is a fictional clinic. Nothing is sent or reserved.</p><figure>${photo("beagle",true)}</figure></div>
      <form><label>Pet’s name<input name="petName" required maxlength="48" placeholder="e.g. Pepper" pattern=".*\\S.*"></label>
      <label>Pet type<select name="pet">${pets.map(p => `<option>${p}</option>`).join("")}</select></label>
      <label>Reason for visit<select name="service">${services.map(([label]) => `<option>${label}</option>`).join("")}</select></label>
      <label>Preferred day<input type="date" name="date" required></label>
      <fieldset><legend>Sample times</legend>${["9:00 am","11:30 am","2:00 pm","5:30 pm"].map((t,i) => `<label><input type="radio" name="time" value="${t}" ${i ? "" : "checked"}><span>${t}</span></label>`).join("")}</fieldset>
      <button class="bw-btn" type="submit">Review visit ${arrow}</button></form>
      <div hidden class="bw-review"><h2 tabindex="-1">Visit summary</h2><p></p><small>Demo only. No appointment has been booked.</small><button type="button" class="bw-btn">Edit details ${arrow}</button></div></section>`,
  },
];

export const barkwell: Site = {
  pages,
  shell: ({ html, path }) => `<div class="bw">
    <header class="bw-head"><div class="bw-wrap">${logo}
      <nav id="bw-nav" aria-label="Barkwell">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav>
      ${button("book","Book a visit")}<button type="button" class="bw-menu" aria-expanded="false" aria-controls="bw-nav">Menu</button>
    </div></header>
    ${html}
    <footer class="bw-foot"><div class="bw-wrap">
      ${path === "book" ? "" : `<div class="bw-final"><h2>Bring a friend.</h2>${button("book","Book a visit")}</div>`}
      <div>${logo}<p>Indiranagar, Bengaluru<br>Every day, 9 am to 7 pm</p><nav aria-label="More from Barkwell">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav></div>
      <small>Fictional clinic concept by Tevanza. Animal photography from Unsplash.</small>
    </div></footer>
  </div>`,
};
