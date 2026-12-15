import {
  bento, build, cards, duo, end, faq, hero, index, menu, pan, plans, steps, svg, table, ticker, times, words,
} from "./kit";

export const creativeBusiness: Record<string, string> = {
  halflight: build(
    "Halflight",
    { f: ["syne", "inter"], c: ["#e8e6e3", "#151413", "#ff4a1c", "#8fa7a1"], hs: 13.6, hm: 14.4, weight: 800, lead: 0.84, track: -0.07, look: "line", nav: "bar", fx: "lines" },
    "Portraits, places and people at work",
    hero("mega", {
      k: "Photographs for magazines, brands and families",
      t: "Halflight",
      p: "One photographer, two cameras, mostly the hour before sunset.",
      b: ["Book a shoot", "See the work"],
      art: svg(1300, 620, `
        <defs><linearGradient id="hl1" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffb36b"/><stop offset=".6" stop-color="#ff4a1c"/><stop offset="1" stop-color="#5c1c14"/></linearGradient><linearGradient id="hl2" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#0f1514"/><stop offset="1" stop-color="#8fa7a1"/></linearGradient></defs>
        <g data-a="par"><g transform="rotate(-5 230 340)"><rect x="60" y="110" width="330" height="440" fill="url(#hl2)"/><path d="M140 550c0-110 30-170 90-180-50-20-64-70-56-120 10-56 60-84 110-70s74 70 54 120c-10 30-30 50-46 60 80 10 98 90 98 190z" fill="#151413"/></g></g>
        <g data-a="float"><rect x="430" y="30" width="440" height="560" fill="url(#hl1)"/><circle cx="660" cy="300" r="82" fill="#fff0d6"/><path d="M430 430c100-40 200-10 300-30s100-10 140 0v190H430z" fill="#3a120c"/><path d="M600 590c0-90 20-120 34-150-18-8-24-30-20-48 6-24 30-30 46-22s22 30 12 48c36 20 44 80 48 172z" fill="#120605"/></g>
        <g data-a="par"><g transform="rotate(6 1070 350)"><rect x="910" y="140" width="320" height="410" fill="#8fa7a1"/><path d="M910 420l90-120 70 80 60-70 100 130v110H910z" fill="#4b625d"/><path d="M910 480c90-30 220-20 320 0v70H910z" fill="#22302d"/><circle cx="1150" cy="220" r="34" fill="#e8e6e3"/></g></g>`, "meet"),
    }),
    [
      pan("Work", "Recent *frames*", [
        ["Fisher, off season", "Portrait series, shot on one morning in August.", "boat"],
        ["The last typewriter shop", "Ribbon ink, dust, and a very good laugh.", "ledger"],
        ["Monsoon kitchens", "Eleven homes, one week of rain.", "cup"],
        ["Night shift", "People who keep the city on.", "moon"],
        ["My father's radio", "A still life, more or less.", "sound"],
      ]),
      words("Approach", "I talk for the first twenty minutes. The camera comes out *after* you've forgotten about it.", "alt"),
      menu("Rates", "Simple *prices*", [
        ["Portrait", "Ninety minutes, twelve finished frames", "₹14,000"],
        ["Half day", "One place, up to four hours", "₹32,000"],
        ["Full day", "For brands and magazines", "₹58,000"],
        ["Family, at home", "Bring the dog", "₹18,000"],
      ]),
      end("Book", "What time is *sunset?*", "Shoots are booked by light, not by the hour.", "Hold a date", "ac", [
        ["For", ["A portrait", "A brand", "A family", "A story"]],
        ["When", ["This month", "Next month", "Flexible"]],
      ]),
    ],
  ),

  "pheras-and-co": build(
    "Pheras & Co",
    { f: ["chonburi", "hanken"], c: ["#7c1034", "#ffeedd", "#ffb454", "#ff7fa0"], hs: 9.6, hm: 14.2, lead: 1, track: -0.03, radius: 18, look: "soft", nav: "center", fx: "words" },
    "Wedding planners, forty weekends a year",
    hero("orbit", {
      k: "Wedding planning and design",
      t: "You dance. We *count chairs.*",
      p: "Three days, four hundred guests and one uncle with opinions. We've got a spreadsheet for him too.",
      b: ["Start planning", "What we do"],
      art: svg(1600, 900, `
        ${times(9, (i) => `<g data-a="sway"><path d="M${i * 200} 0v${i === 4 ? 40 : 120 + ((i * 70) % 170)}" stroke="#ffb454" stroke-width="4"/>${times(i === 4 ? 1 : 3 + (i % 3), (k) => `<circle cx="${i * 200}" cy="${26 + k * 42}" r="20" fill="${k % 2 ? "#ffb454" : "#ff8a3d"}"/><circle cx="${i * 200}" cy="${26 + k * 42}" r="9" fill="#ffd98a"/>`)}</g>`)}
        <g data-a="spin"><g fill="none" stroke="#ffb454" stroke-opacity=".5" stroke-width="3">${times(16, (i) => `<ellipse cx="800" cy="130" rx="46" ry="110" transform="rotate(${i * 22.5} 800 470)"/>`)}<circle cx="800" cy="470" r="420"/></g></g>
        ${[[170, 700, 1], [1430, 700, 1]].map(([x, y]) => `<g><path d="M${Number(x) - 90} ${y}q90 100 180 0l-20 60a80 40 0 0 1-140 0z" fill="#ffb454"/><path data-a="pulse" d="M${x} ${Number(y) - 110}c40 56 44 80 22 106q-22 16-44 0c-22-26-18-50 22-106z" fill="#ffe9b0"/></g>`).join("")}
        ${[0, 1, 2, 7, 8, 9, 10, 15, 16, 17, 22, 23].map((i) => `<g data-a="float"><ellipse cx="${(i * 211) % 1600}" cy="${300 + ((i * 97) % 520)}" rx="13" ry="7" fill="${i % 2 ? "#ff7fa0" : "#ffb454"}" transform="rotate(${i * 40} ${(i * 211) % 1600} ${300 + ((i * 97) % 520)})"/></g>`).join("")}`),
    }),
    [
      cards("Services", "As much help as you *want*", [
        ["Everything", "From the first guest list to the last taxi.", "8 to 12 months", "rings"],
        ["Design only", "Colour, flowers, stage, light. You run the rest.", "3 months", "flower"],
        ["On the day", "You planned it. We'll carry the clipboard.", "2 weeks' handover", "ledger"],
      ]),
      steps("Three days", "How a weekend *flows*", [
        ["Friday, mehendi", "Low seats, loud aunties, soft lights."],
        ["Saturday, sangeet", "Rehearsed dances. Unrehearsed ones too."],
        ["Sunday, vows", "Mandap at dawn. Lunch by noon."],
        ["Sunday night", "You sleep. We return the chairs."],
      ], "ac"),
      plans("Fees", "Flat fees, *no commission*", [
        ["On the day", "₹85,000", "flat", ["Two coordinators", "Vendor timeline", "Emergency sewing kit"]],
        ["Design and plan", "₹2,40,000", "from", ["Full design", "Vendor contracts checked", "Weekly calls"]],
        ["Away wedding", "₹4,50,000", "from", ["Travel and rooms for guests", "Local team on site", "Three site visits"]],
      ]),
      faq("Questions", "Asked by *mothers*", [
        ["Do you take money from vendors?", "Never. You see every quote exactly as we do."],
        ["Can you work with our family priest?", "Of course. We call him first."],
        ["How early should we start?", "Ten months is comfortable. We have done it in six weeks and would rather not."],
      ], "alt"),
      end("Start planning", "Got a *date?*", "Even a season will do. The first call is free and usually runs over.", "Talk to a planner", "ac", [
        ["Guests", ["Under 100", "100 to 300", "Plenty"]],
        ["Season", ["Winter", "Spring", "Monsoon"]],
      ]),
    ],
  ),

  "static-bloom": build(
    "Static Bloom",
    { f: ["climate", "space"], c: ["#ff3df2", "#1a0033", "#1a0033", "#c6ff00"], hs: 8.8, hm: 12.4, lead: 0.96, track: -0.03, radius: 0, look: "block", nav: "bar", fx: "chars" },
    "Three nights, two stages, one field",
    hero("poster", {
      k: "Music festival, 12 to 14 February",
      t: "Loud in a field",
      p: "Thirty-one acts, two stages and a silent meadow for when you've had enough.",
      b: ["Get tickets", "The line-up"],
      art: svg(1200, 560, `
        <rect width="1200" height="560" fill="#1a0033"/><g data-a="spin">${times(24, (i) => `<path d="M600 300L585-500h30z" fill="${["#ff3df2", "#c6ff00", "#00e5ff"][i % 3]}" opacity=".75" transform="rotate(${i * 15} 600 300)"/>`)}</g>
        <g data-a="pulse">${times(8, (i) => `<ellipse cx="600" cy="180" rx="64" ry="112" fill="${i % 2 ? "#c6ff00" : "#ffef5c"}" transform="rotate(${i * 45} 600 300)"/>`)}<circle cx="600" cy="300" r="86" fill="#ff3df2" stroke="#1a0033" stroke-width="12"/><circle cx="572" cy="288" r="10" fill="#1a0033"/><circle cx="628" cy="288" r="10" fill="#1a0033"/><path d="M560 320q40 40 80 0" fill="none" stroke="#1a0033" stroke-width="10" stroke-linecap="round"/></g>
        <g fill="#c6ff00">${times(40, (i) => `<rect data-a="bars" x="${i * 30 + 6}" y="${560 - (40 + ((i * 47) % 110))}" width="18" height="${40 + ((i * 47) % 110)}"/>`)}</g>`),
    }),
    [
      ticker(["Doors 3 PM", "Last act 1 AM", "Camping included", "Earplugs free"], "alt"),
      table("Line-up", "Who's *on*", [
        ["Stage", "Friday", "Saturday", "Sunday"],
        ["Big Petal, 9 PM", "Neon Goat", "Paper Tigers Union", "Amma's Synth"],
        ["Big Petal, 7 PM", "Low Battery", "Juno Kapoor-Lane", "The Ceiling Fans"],
        ["Root Stage, 8 PM", "DJ Filter Coffee", "Soft Riot", "Velcro Moon"],
        ["Root Stage, 5 PM", "Tape Hiss", "Monsoon Debt", "Open mic"],
      ]),
      cards("The field", "Where to *be*", [
        ["Big Petal", "Main stage. Bring lungs.", "Until 1 AM", "sound"],
        ["Silent meadow", "Hammocks, tea, absolutely no DJs.", "All day", "flower"],
        ["Midnight kitchen", "Fourteen stalls, one long table.", "Until 3 AM", "cone"],
      ]),
      plans("Tickets", "Pick a *petal*", [
        ["One night", "₹1,900", "Friday or Sunday", ["Both stages", "Shuttle back to town", "Free water"]],
        ["Whole bloom", "₹4,200", "three nights", ["Camping spot", "Both stages", "Festival bandana"]],
        ["Soft landing", "₹7,800", "three nights", ["Tent set up for you", "Real mattress", "Short toilet queue"]],
      ], "alt"),
      faq("Before you come", "Bring *boots*", [
        ["Is there an age limit?", "Sixteen and over, or with an adult. Under tens are free and get ear defenders."],
        ["What if it rains?", "We play. Stages are covered and so is the kitchen."],
        ["Can I leave and come back?", "Yes, all weekend, with your wristband."],
      ]),
      end("Tickets", "See you in the *mud*", "Up to six per person.", "Take me to tickets", "", [
        ["Ticket", ["One night", "Whole bloom", "Soft landing"]],
        ["How many", ["1", "2", "4", "6"]],
      ]),
    ],
  ),

  "long-take": build(
    "Long Take",
    { f: ["bebas", "libre"], c: ["#101010", "#f0ede6", "#e7ff4f", "#7a7f88"], hs: 17, hm: 22, lead: 0.82, track: -0.01, look: "line", nav: "bar", fx: "lines" },
    "Film and video production",
    hero("full", {
      k: "Production company, script to screen",
      t: "We'll wait for the *light*",
      p: "Commercials, documentaries and the occasional music video with a horse in it.",
      b: ["Start a film", "Watch list"],
      art: svg(1600, 900, `
        <rect width="1600" height="900" fill="#1a1b1d"/><path data-a="pulse" d="M1500-40L420 300v330l1080 330z" fill="#e7ff4f" opacity=".13"/>
        <g><rect x="180" y="150" width="560" height="330" fill="#e7ff4f"/><circle data-a="par" cx="520" cy="300" r="70" fill="#101010"/><path d="M180 410c120-60 260-10 360-40s140-20 200 0v110H180z" fill="#101010"/><path d="M300 420c0-50 8-70 20-84-10-8-10-24 0-32s26-4 30 8-2 20-8 26c16 14 22 40 22 82z" fill="#e7ff4f"/><rect x="180" y="150" width="560" height="330" fill="none" stroke="#f0ede6" stroke-width="7"/></g>
        <g data-a="float"><rect x="1010" y="290" width="340" height="220" rx="16" fill="#2c2e31" stroke="#f0ede6" stroke-width="6"/><path d="M1010 340l-110-46v210l110-46z" fill="#2c2e31" stroke="#f0ede6" stroke-width="6" stroke-linejoin="round"/><g data-a="spin"><circle cx="1090" cy="200" r="92" fill="#2c2e31" stroke="#f0ede6" stroke-width="6"/>${times(5, (i) => `<circle cx="1090" cy="146" r="18" fill="#101010" transform="rotate(${i * 72} 1090 200)"/>`)}</g><g data-a="spin"><circle cx="1280" cy="200" r="92" fill="#2c2e31" stroke="#f0ede6" stroke-width="6"/>${times(5, (i) => `<circle cx="1280" cy="146" r="18" fill="#101010" transform="rotate(${i * 72} 1280 200)"/>`)}</g><circle data-a="pulse" cx="1310" cy="330" r="11" fill="#ff4b3a"/></g><path d="M1180 510l-130 340M1180 510v350M1180 510l130 340" stroke="#f0ede6" stroke-width="9" stroke-linecap="round"/>`),
    }),
    [
      index("Films", "Watch *list*", [
        ["Seventeen kilos of salt", "Documentary", "24 min"],
        ["A bus called Tuesday", "Short film", "11 min"],
        ["Hold still", "Commercial, furniture", "60 sec"],
        ["Horse in a lift", "Music video", "3 min 40"],
      ]),
      steps("Process", "Script, shoot, *shush*", [
        ["Write", "Two pages. If it needs ten, it isn't ready."],
        ["Plan", "Locations, cast, weather, plan B."],
        ["Shoot", "Small crew, long lunch, early start."],
        ["Cut", "Two rounds of notes. Then we lock the door."],
      ], "ac"),
      words("Belief", "Nobody ever said the *best part* was the logo."),
      bento("In house", "Everything but the *horse*", "clapper", [
        ["Two cinema cameras", "And a third that's been in the sea."],
        ["Edit suite", "Dark, quiet, biscuits."],
        ["Colour", "Graded in the room with you."],
        ["Sound", "Recorded properly, the first time."],
        ["Permits", "We know who to call."],
      ], "alt"),
      end("Start a film", "Roll *when ready*", "Tell us the idea in one sentence.", "Send the idea", "ac", [
        ["It's a", ["Commercial", "Documentary", "Music video", "Not sure"]],
        ["Length", ["Under 1 min", "1 to 5", "Longer"]],
      ]),
    ],
  ),

  "kitchen-table-radio": build(
    "Kitchen Table Radio",
    { f: ["gasoek", "outfit"], c: ["#ffe9e0", "#2b1511", "#e03616", "#5c8d89"], hs: 8.8, hm: 12.4, lead: 0.96, track: -0.04, radius: 22, look: "soft", nav: "pill", fx: "zoom" },
    "New episode every second Thursday",
    hero("flip", {
      k: "A podcast about ordinary jobs",
      t: "Put the *kettle* on",
      p: "Long talks with lift mechanics, school cooks and the person who names paint colours.",
      b: ["Play the latest", "All episodes"],
      art: svg(760, 860, `
        <rect width="760" height="860" fill="#5c8d89"/><rect y="640" width="760" height="220" fill="#b9663b"/><path d="M0 640h760" stroke="#2b1511" stroke-width="10"/>${times(6, (i) => `<rect x="${i * 130}" y="0" width="64" height="640" fill="#54827e"/>`)}
        <g data-a="float"><rect x="110" y="340" width="540" height="330" rx="46" fill="#e03616" stroke="#2b1511" stroke-width="11"/><circle cx="280" cy="505" r="112" fill="#2b1511"/><g data-a="spin"><circle cx="280" cy="505" r="80" fill="none" stroke="#ffe9e0" stroke-width="8" stroke-dasharray="18 14"/></g><circle data-a="pulse" cx="280" cy="505" r="38" fill="#ffc45c"/><rect x="430" y="400" width="180" height="76" rx="12" fill="#ffe9e0"/><path data-a="sway" d="M520 470v-60" stroke="#e03616" stroke-width="7"/><path d="M446 456h148" stroke="#2b1511" stroke-width="5" stroke-dasharray="5 14"/><circle cx="470" cy="560" r="34" fill="#ffe9e0" stroke="#2b1511" stroke-width="8"/><circle cx="572" cy="560" r="34" fill="#ffe9e0" stroke="#2b1511" stroke-width="8"/><path d="M470 560v-26M572 560l18-18" stroke="#2b1511" stroke-width="8" stroke-linecap="round"/><path d="M190 340v-50a30 30 0 0 1 30-30h320a30 30 0 0 1 30 30v50" fill="none" stroke="#2b1511" stroke-width="20"/><path d="M590 340l70-230" stroke="#2b1511" stroke-width="8"/><circle cx="662" cy="104" r="12" fill="#ffc45c"/></g>
        <g fill="none" stroke="#ffe9e0" stroke-width="10" stroke-linecap="round"><path data-a="pulse" d="M600 80a70 70 0 0 1 0-90M724 60a70 70 0 0 1 0 90"/></g><path d="M560 700h130v60a50 50 0 0 1-50 50h-30a50 50 0 0 1-50-50zM690 716h14a24 24 0 0 1 0 50h-18" fill="#ffe9e0" stroke="#2b1511" stroke-width="9"/>`),
      x: ["About 50 minutes", "Free everywhere"],
    }),
    [
      index("Episodes", "Pull up a *chair*", [
        ["The woman who tunes bells", "Seventy-one steps up, twice a week", "52 min"],
        ["He names paint", "Why 'Tuesday Grey' nearly didn't happen", "47 min"],
        ["Lift, seventh floor, stuck", "A mechanic on panic and patience", "55 min"],
        ["Lunch for nine hundred", "One school, one pot, one cook", "49 min"],
        ["Lost property", "The umbrellas are only the start", "44 min"],
      ]),
      duo("Hosts", "Two people, one *biscuit tin*", "Leela asks the questions. Arun asks the follow-ups and eats the biscuits. Recorded at a real kitchen table, fridge hum included.", ["Every guest chooses the snack", "No adverts in the middle", "Full transcripts for each episode"], "mic", "alt"),
      cards("Join in", "Be *part* of it", [
        ["Suggest a guest", "Your aunt with the unusual job. Her.", "Two lines is plenty", "chat"],
        ["Come to a live one", "Forty chairs, one kettle.", "Four times a year", "ticket"],
        ["Support the show", "Keeps the microphones on.", "From ₹99 a month", "heart"],
      ]),
      end("Listen", "It's *still warm*", "Choose how you'd like new episodes.", "Follow the show", "ac", [
        ["Send it by", ["Podcast app", "Email", "WhatsApp"]],
      ]),
    ],
  ),

  "quill-and-clause": build(
    "Quill & Clause",
    { f: ["newsreader", "libre"], c: ["#f2f3f5", "#13233a", "#9b2335", "#c9b458"], hs: 8, hm: 12.6, weight: 500, lead: 0.98, track: -0.04, look: "print", nav: "bar", fx: "lines" },
    "Advocates and advisers",
    hero("side", {
      k: "Commercial and family law",
      t: "Plain words for *serious* things",
      p: "Contracts, disputes, property and family matters, explained so you can repeat them at dinner.",
      b: ["Arrange a call", "How we help"],
      art: svg(700, 900, `
        <rect width="700" height="900" fill="#13233a"/><g data-a="par"><circle cx="420" cy="260" r="190" fill="#c9b458"/></g>
        <g fill="#f2f3f5"><path d="M110 330L350 210l240 120v40H110z"/><rect x="90" y="770" width="520" height="38"/><rect x="60" y="820" width="580" height="46"/></g>
        ${[140, 260, 380, 500].map((x) => `<g data-a="grow"><rect x="${x}" y="390" width="62" height="370" fill="#f2f3f5"/>${times(3, (i) => `<path d="M${x + 15 + i * 16} 400v350" stroke="#13233a" stroke-opacity=".35" stroke-width="4"/>`)}</g>`).join("")}
        <path d="M300 808V600a50 50 0 0 1 100 0v208z" fill="#9b2335" opacity="0"/><g data-a="sway"><path d="M350 246v74M300 270h100" stroke="#9b2335" stroke-width="8" stroke-linecap="round"/><path d="M272 306a28 28 0 0 0 56 0zM372 306a28 28 0 0 0 56 0z" fill="#9b2335"/><path d="M300 270l-24 36M300 270l24 36M400 270l-24 36M400 270l24 36" stroke="#9b2335" stroke-width="4"/></g>`),
    }),
    [
      index("Practice", "How we *help*", [
        ["Agreements", "Vendor, client, partner, employment", "Fixed fee"],
        ["Disputes", "Notices, mediation, court", "Staged fee"],
        ["Property", "Title checks, sale deeds, leases", "Fixed fee"],
        ["Family", "Wills, separation, guardianship", "Hourly, capped"],
        ["Starting a company", "Structure, filings, founders' terms", "Fixed fee"],
      ]),
      steps("Working together", "What *happens* next", [
        ["A call", "Thirty minutes. We tell you if you need a lawyer at all."],
        ["A letter", "One page: what we'll do, by when, for how much."],
        ["The work", "Updates every Friday, even when nothing moved."],
      ], "alt"),
      table("Fees", "Written down, *before* we start", [
        ["Work", "Fee", "Usual time"],
        ["Contract review, up to 20 pages", "₹12,000", "3 working days"],
        ["Legal notice", "₹8,500", "2 working days"],
        ["Property title report", "₹18,000", "10 working days"],
        ["Will, with one revision", "₹9,000", "1 week"],
      ]),
      faq("Questions", "Often *asked*", [
        ["Is the first call confidential?", "Yes, whether or not you go on to work with us."],
        ["Do you promise results?", "No, and be careful of anyone who does. We promise effort, honesty and replies."],
        ["Can we meet online?", "Yes. Signatures and some court matters may still need you in person."],
      ]),
      end("Arrange a call", "Start with a *question*", "Please don't send documents yet. A line about the subject is enough.", "Request a call", "ac", [
        ["It's about", ["A contract", "A dispute", "Property", "Family"]],
        ["How soon", ["Today", "This week", "No rush"]],
      ]),
    ],
  ),

  "tally-and-true": build(
    "Tally & True",
    { f: ["familjen", "familjen"], c: ["#d9f2e6", "#0e2a24", "#ff6f3c", "#1d8f6a"], hs: 7.4, hm: 13, weight: 700, lead: 0.92, track: -0.06, radius: 16, look: "soft", nav: "bar", fx: "words" },
    "Accounts, tax and filings",
    hero("split", {
      k: "Chartered accountants for small firms",
      t: "Books that *balance.* Owners who sleep.",
      p: "GST, tax, payroll and a monthly call in normal language. Send us the shoebox.",
      b: ["Send the shoebox", "What we handle"],
      art: svg(820, 820, `
        <rect width="820" height="820" fill="#1d8f6a"/><g data-a="spin"><circle cx="410" cy="410" r="350" fill="none" stroke="#d9f2e6" stroke-opacity=".3" stroke-width="3" stroke-dasharray="2 22" stroke-linecap="round"/></g>
        <g data-a="float"><path d="M240 90h340v560l-34-26-34 26-34-26-34 26-34-26-34 26-34-26-34 26-34-26-34 26z" fill="#fff"/><g stroke="#0e2a24" stroke-width="12" stroke-linecap="round"><path data-a="draw" d="M290 170h150"/><path data-a="draw" d="M290 230h110M490 230h40"/><path data-a="draw" d="M290 285h140M480 285h50"/><path data-a="draw" d="M290 340h90M500 340h30"/><path data-a="draw" d="M290 395h130M470 395h60"/></g><path d="M290 450h240" stroke="#0e2a24" stroke-width="5" stroke-dasharray="9 10"/><text x="290" y="530" font-family="var(--fd)" font-size="60" font-weight="700" fill="#0e2a24">₹0.00</text><text x="290" y="572" font-family="var(--fb)" font-size="24" font-weight="600" fill="#1d8f6a">difference found</text></g>
        <g data-a="pop"><circle cx="600" cy="600" r="104" fill="#ff6f3c"/><path data-a="draw" d="M548 604l38 38 70-80" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/></g>
        <g data-a="sway"><g transform="rotate(-12 170 640)"><rect x="80" y="520" width="180" height="230" rx="20" fill="#0e2a24"/><rect x="102" y="544" width="136" height="50" rx="8" fill="#d9f2e6"/>${times(9, (i) => `<rect x="${102 + (i % 3) * 49}" y="${612 + Math.floor(i / 3) * 42}" width="38" height="30" rx="7" fill="${i === 8 ? "#ff6f3c" : "#3c5e55"}"/>`)}</g></g>`),
    }),
    [
      bento("We handle", "All the *acronyms*", "ledger", [
        ["GST returns", "Filed by the 10th. You approve from your phone."],
        ["Income tax", "Planned in April, not panicked in March."],
        ["Payroll", "Salaries, slips, PF and ESI."],
        ["Books", "Updated weekly, reconciled monthly."],
        ["Notices", "We open the scary envelopes."],
      ]),
      table("Calendar", "The *year*, on one page", [
        ["When", "What's due", "What you do"],
        ["Every month", "GST returns and payroll", "Tap approve"],
        ["June to December", "Advance tax", "Set the money aside"],
        ["July", "Personal tax returns", "Send two documents"],
        ["September", "Audit, if it applies", "Answer our list"],
      ], "alt"),
      plans("Plans", "A fee you can *predict*", [
        ["Just me", "₹1,500", "per month", ["Books and tax return", "GST if registered", "Two calls a year"]],
        ["Small firm", "₹5,500", "per month", ["Books, GST and payroll", "Monthly numbers call", "Notice replies"]],
        ["Growing", "₹14,000", "per month", ["Everything in Small firm", "Cash-flow forecast", "Your own finance lead"]],
      ]),
      faq("Questions", "Go on, *ask*", [
        ["My books are two years behind. Is that bad?", "It's common. We price the clean-up separately and finish it in four to six weeks."],
        ["Do I have to change software?", "No. We work with whatever you use, including paper."],
        ["Who will I talk to?", "One named accountant, with a phone number."],
      ]),
      end("Get started", "Bring the *shoebox*", "The first review is free. We'll tell you what's urgent and what isn't.", "Book a review", "ac", [
        ["I run", ["Just me", "A shop", "A company"]],
        ["Biggest headache", ["GST", "Tax", "Payroll", "All of it"]],
      ]),
    ],
  ),

  northbound: build(
    "Northbound",
    { f: ["bigshoulders", "archivo"], c: ["#f26a1b", "#14181d", "#14181d", "#ffe7c7"], hs: 15.5, hm: 20, weight: 800, lead: 0.82, track: -0.025, upper: true, radius: 4, look: "print", nav: "bar", fx: "skew" },
    "Road freight and warehousing",
    hero("ledger", {
      k: "Freight across 22 states",
      t: "It left. It's *there.*",
      p: "Full loads, part loads and cold boxes. One phone number, live location, proof of delivery in minutes.",
      b: ["Get a rate", "Routes"],
      art: svg(1600, 520, `
        <rect width="1600" height="520" fill="#ffe7c7"/><g data-a="drift"><path d="M-100 330l220-120 160 80 260-160 240 150 180-90 260 130 200-90 400 160v200H-100z" fill="#f7b98a"/></g><path d="M0 400h1600v120H0z" fill="#14181d"/><g data-a="dash"><path d="M-200 462h2000" stroke="#ffe7c7" stroke-width="9" stroke-dasharray="80 60"/></g>
        <g data-a="shake"><rect x="300" y="120" width="760" height="260" rx="10" fill="#14181d"/><rect x="322" y="142" width="716" height="216" fill="#f26a1b"/><text x="360" y="292" font-family="var(--fd)" font-weight="800" font-size="140" fill="#14181d" letter-spacing="-3">NORTHBOUND</text><path d="M1076 190h130c34 0 52 14 68 44l46 84v62h-244z" fill="#14181d"/><path d="M1110 216h92c22 0 34 10 44 30l30 56h-166z" fill="#9fd3e6"/><rect x="270" y="372" width="1070" height="28" fill="#2b3138"/><rect x="1306" y="336" width="30" height="22" rx="5" fill="#ffe36b"/></g>
        ${[390, 490, 900, 1000, 1220].map((x) => `<g data-a="spin"><circle cx="${x}" cy="408" r="44" fill="#14181d" stroke="#ffe7c7" stroke-width="5"/><circle cx="${x}" cy="408" r="18" fill="#ffe7c7"/><path d="M${x} 372v72M${x - 36} 408h72" stroke="#f26a1b" stroke-width="5"/></g>`).join("")}
        <g data-a="drift" stroke="#14181d" stroke-width="7" stroke-linecap="round"><path d="M60 190h160M110 240h130M40 290h170"/></g>`),
    }),
    [
      ticker(["Mumbai", "Pune", "Hubballi", "Bengaluru", "Chennai", "Hyderabad", "Nagpur", "Delhi"], "alt"),
      table("Routes", "Where we go *daily*", [
        ["From", "To", "Full load", "Part load", "Days"],
        ["Bengaluru", "Mumbai", "₹38,000", "₹9 per kg", "2"],
        ["Chennai", "Hyderabad", "₹26,000", "₹7 per kg", "1"],
        ["Pune", "Delhi", "₹54,000", "₹12 per kg", "3"],
        ["Hubballi", "Nagpur", "₹35,000", "₹10 per kg", "2"],
      ], "", "Sample rates. Yours is fixed when you book."),
      cards("Services", "What we *carry*", [
        ["Full truck", "Your load, your locks, no stops.", "Up to 28 tonnes", "truck"],
        ["Part load", "Share the road, pay for the space.", "From 50 kg", "crate"],
        ["Cold box", "Minus 18 to plus 8, logged every minute.", "Pharma and food", "gear"],
      ]),
      steps("Booking", "Four *calls* fewer", [
        ["Quote", "Weight, pick-up, drop. Price in a minute."],
        ["Load", "Named driver, sealed doors, photo."],
        ["Track", "One link. Share it with your customer."],
        ["Signed", "Proof of delivery before the engine cools."],
      ], "alt"),
      end("Get a rate", "What needs *moving?*", "Rates hold for 48 hours.", "Get my rate", "", [
        ["Load", ["Full truck", "Part load", "Cold box"]],
        ["When", ["Today", "This week", "Regularly"]],
      ]),
    ],
  ),

  sunfold: build(
    "Sunfold",
    { f: ["outfit", "outfit"], c: ["#fffbe8", "#13284a", "#ffb300", "#2f7de1"], hs: 10, hm: 15, weight: 700, lead: 0.9, track: -0.06, radius: 30, look: "soft", nav: "pill", fx: "words" },
    "Rooftop solar for homes and shops",
    hero("center", {
      k: "Rooftop solar, installed in three days",
      t: "Your roof has a *job* now",
      p: "We design it, install it and deal with the electricity board. You get a smaller bill and a nice graph.",
      b: ["Estimate my roof", "How it works"],
      art: svg(1600, 600, `
        <g data-a="spin"><circle cx="800" cy="330" r="130" class="a"/>${times(20, (i) => `<rect x="792" y="${110 - (i % 2) * 40}" width="16" height="${60 + (i % 2) * 40}" rx="8" class="a" transform="rotate(${i * 18} 800 330)"/>`)}</g>
        <path d="M0 520h1600v80H0z" fill="#8ccf8f"/>
        ${[[90, 320, 1, "#ff8f6b"], [560, 270, 1.25, "#2f7de1"], [1120, 330, 1, "#13284a"]].map(([x, y, s, c]) => `<g data-a="grow"><g transform="translate(${x} ${y}) scale(${s})"><path d="M20 100h320v130H20z" fill="#fff"/><path d="M20 100h320v130H20z" fill="${c}" opacity=".18"/><path d="M-20 104L90 0h200l90 104z" fill="${c}"/><g transform="translate(70 18)"><path d="M30 0h160l48 70H-14z" fill="#13284a" stroke="#fff" stroke-width="5"/><path d="M70 0L50 70M112 0v70M152 0l26 70M10 34h204" stroke="#8fc0ff" stroke-width="4"/></g><rect x="60" y="140" width="60" height="54" rx="6" class="a"/><rect x="160" y="140" width="50" height="90" rx="6" fill="${c}"/><rect x="250" y="140" width="60" height="54" rx="6" class="a"/></g></g>`).join("")}
        <path data-a="draw" d="M460 520c60-60 90 20 150-20M1010 520c50-60 80 20 150-16" fill="none" stroke="var(--ink)" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 18"/>`),
    }),
    [
      steps("How it works", "Roof to *running*", [
        ["Look", "We measure your roof from satellite and confirm on site."],
        ["Plan", "Panels, shade, cost and payback on one page."],
        ["Install", "Three days. No drilling through slabs."],
        ["Switch on", "We handle the meter and the paperwork."],
      ]),
      bento("The numbers", "Worked out for *your* roof", "panel", [
        ["See before you sign", "We model a full year of sun on your actual roof, trees and water tank included."],
        ["Sell the extra", "Net metering set up for you."],
        ["Phone graph", "Oddly addictive."],
        ["Cleaned twice a year", "First two years included."],
        ["Storm-rated", "Mounts tested for coastal wind."],
      ], "alt"),
      plans("Sizes", "What fits *most* roofs", [
        ["2 kW", "₹1.4 lakh", "before subsidy", ["1 to 2 bedrooms", "About 200 sq ft", "Fans, lights, fridge"]],
        ["3 kW", "₹1.9 lakh", "before subsidy", ["3 bedrooms", "About 300 sq ft", "Adds one air conditioner"]],
        ["5 kW", "₹3 lakh", "before subsidy", ["Large homes and shops", "About 500 sq ft", "Adds two and a car"]],
      ], "", "Sample prices. Yours depends on the roof and current subsidy rules."),
      faq("Questions", "In *daylight*", [
        ["What happens at night?", "You draw from the grid as usual. Extra daytime units offset it on your bill."],
        ["Does it work when it's cloudy?", "Yes, at a lower level. Our yearly estimate already counts the monsoon."],
        ["What if the roof needs repairs later?", "We can lift and refit the panels in a day."],
      ]),
      end("Estimate", "How *sunny* are you?", "Two answers and we'll send a first estimate.", "Estimate my roof", "ac", [
        ["Monthly bill", ["Under ₹2,000", "₹2,000 to 5,000", "More"]],
        ["Roof", ["Flat", "Sloped", "Shared"]],
      ]),
    ],
  ),

  "torque-foundry": build(
    "Torque Foundry",
    { f: ["chivo", "chivo"], c: ["#cfd6da", "#0f1a20", "#0062c4", "#ff8a00"], hs: 7.2, hm: 13.5, weight: 800, lead: 0.9, track: -0.06, radius: 2, look: "line", nav: "bar", fx: "skew" },
    "Precision parts, batches of 1 to 50,000",
    hero("frame", {
      k: "CNC machining and casting",
      t: "Within a *hair.* Less, usually.",
      p: "Send a drawing before noon and get a price the same day. Aluminium, steel, brass and patience.",
      b: ["Upload a drawing", "Capabilities"],
      art: svg(1600, 900, `
        <rect width="1600" height="900" fill="#e3e8eb"/><g stroke="#0062c4" stroke-opacity=".16" stroke-width="2">${times(34, (i) => `<path d="M${i * 48} 0v900"/>`)}${times(19, (i) => `<path d="M0 ${i * 48}h1600"/>`)}</g>
        <g data-a="spin">${times(16, (i) => `<rect x="1184" y="96" width="72" height="90" rx="10" fill="#0062c4" transform="rotate(${i * 22.5} 1220 420)"/>`)}<circle cx="1220" cy="420" r="262" fill="#0062c4"/><circle cx="1220" cy="420" r="196" fill="#e3e8eb"/><circle cx="1220" cy="420" r="196" fill="none" stroke="#0f1a20" stroke-width="5"/>${times(6, (i) => `<rect x="1198" y="236" width="44" height="130" fill="#0062c4" transform="rotate(${i * 60} 1220 420)"/>`)}<circle cx="1220" cy="420" r="86" fill="#0f1a20"/><circle cx="1220" cy="420" r="36" fill="#e3e8eb"/></g>
        <g data-a="spinr">${times(10, (i) => `<rect x="886" y="590" width="48" height="60" rx="7" fill="#ff8a00" transform="rotate(${i * 36} 910 730)"/>`)}<circle cx="910" cy="730" r="112" fill="#ff8a00"/><circle cx="910" cy="730" r="38" fill="#0f1a20"/></g>
        <g fill="none" stroke="#0f1a20" stroke-width="3"><path data-a="draw" d="M900 60h640M900 44v32M1540 44v32"/><path data-a="draw" d="M1560 100v640M1544 100h32M1544 740h32"/></g><g font-family="var(--fb)" font-size="22" font-weight="700" fill="#0f1a20"><text x="1170" y="42">Ø 320.00</text><text x="1440" y="800">± 0.005 mm</text></g>`),
    }),
    [
      cards("Capabilities", "What we *cut*", [
        ["CNC milling", "Five axes, parts up to 1.2 m.", "± 0.005 mm", "gear"],
        ["Turning", "Bar work from 3 to 280 mm.", "± 0.01 mm", "wheel"],
        ["Casting", "Aluminium and brass, small batches welcome.", "From 25 pieces", "mill"],
        ["Finishing", "Anodise, powder coat, bead blast.", "In house", "spark"],
      ]),
      table("Materials", "On the *rack*", [
        ["Material", "Good for", "Stock", "Lead time"],
        ["Aluminium 6061", "Housings, brackets", "Always", "5 days"],
        ["Stainless 316", "Food, marine, medical", "Always", "8 days"],
        ["Brass CZ121", "Fittings, fine threads", "Most sizes", "6 days"],
        ["Tool steel D2", "Dies and punches", "To order", "14 days"],
      ], "alt"),
      steps("Orders", "Drawing to *doorstep*", [
        ["Send", "STEP, DXF or a photo of a sketch."],
        ["Price", "Same day, with notes on what costs most."],
        ["Sample", "First piece measured and sent to you."],
        ["Run", "Batch, inspection report, delivery."],
      ]),
      duo("Quality", "Measured *twice*, then again", "Every batch leaves with a report you can check against your own gauge.", ["Temperature-controlled inspection room", "Material certificates on request", "Wrong part? Remade first, discussed later"], "seal", "", 3),
      end("Upload", "Got a *drawing?*", "Tell us roughly what it is and we'll have an engineer call.", "Ask for a price", "ac", [
        ["Quantity", ["1 to 10", "Up to 500", "Thousands"]],
        ["Material", ["Aluminium", "Steel", "Brass", "Advise me"]],
      ]),
    ],
  ),
};
