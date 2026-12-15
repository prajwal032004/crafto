import {
  bento, build, cards, duo, end, faq, hero, index, pan, plans, steps, svg, table, ticker, times, words,
} from "./kit";

const windows = (x: number, y: number, cols: number, rows: number, w: number, h: number, gx: number, gy: number, fill: string) =>
  times(cols * rows, (i) => `<rect x="${x + (i % cols) * gx}" y="${y + Math.floor(i / cols) * gy}" width="${w}" height="${h}" fill="${fill}" opacity="${(i * 7) % 5 ? 0.9 : 0.35}"/>`);

export const propertyTech: Record<string, string> = {
  "loom-and-lintel": build(
    "Loom & Lintel",
    { f: ["gloock", "hanken"], c: ["#c9d3bd", "#22301f", "#8c2f1b", "#e9c46f"], hs: 8.2, hm: 13, lead: 0.96, track: -0.025, look: "line", nav: "bar", fx: "lines" },
    "Interior design studio, by appointment",
    hero("diag", {
      k: "Interiors for homes that get used",
      t: "Rooms that *know* you",
      p: "We design around your 7 AM, your in-laws and the chair you refuse to give up.",
      b: ["Plan my home", "See rooms"],
      art: svg(1000, 900, `
        <rect width="1000" height="900" fill="#55694a"/><rect y="690" width="1000" height="210" fill="#8a5a34"/><path d="M0 690h1000" stroke="#3b4a33" stroke-width="12"/>
        <g data-a="par"><rect x="350" y="120" width="270" height="340" fill="#e9c46f"/><circle cx="486" cy="270" r="84" fill="#8c2f1b"/><path d="M350 370c90-60 180 30 270-30v120H350z" fill="#22301f"/><rect x="350" y="120" width="270" height="340" fill="none" stroke="#f3ead6" stroke-width="16"/></g>
        <g data-a="sway"><path d="M790 0v190" stroke="#22301f" stroke-width="6"/><path d="M700 270a90 90 0 0 1 180 0z" fill="#f3ead6"/><circle cx="790" cy="280" r="26" fill="#ffd98a"/></g><path data-a="pulse" d="M700 280h180l130 420H570z" fill="#ffe7ad" opacity=".16"/>
        <g data-a="grow"><rect x="330" y="500" width="480" height="160" rx="40" fill="#8c2f1b"/></g><rect x="290" y="560" width="90" height="180" rx="40" fill="#6f2313"/><rect x="760" y="560" width="90" height="180" rx="40" fill="#6f2313"/><rect x="360" y="640" width="420" height="90" rx="24" fill="#a63d25"/><g data-a="float"><rect x="440" y="540" width="120" height="120" rx="18" fill="#e9c46f" transform="rotate(-8 500 600)"/></g><path d="M330 740v44M810 740v44" stroke="#22301f" stroke-width="14"/>
        <g data-a="sway"><path d="M930 760C930 620 900 560 880 480M930 700c40-60 60-110 50-190M928 640c-50-40-90-50-130-40" fill="none" stroke="#1c2b19" stroke-width="10" stroke-linecap="round"/></g><path d="M880 750h110l-16 100h-78z" fill="#f3ead6"/>
        <ellipse cx="560" cy="830" rx="330" ry="36" fill="#c98f52"/>`),
    }),
    [
      pan("Rooms", "Seven rooms, seven *tempers*", [
        ["The slow kitchen", "Stone counters, open shelves and one drawer nobody asks about.", "lamp"],
        ["The reading corner", "A window seat built to the length of a nap.", "chair"],
        ["The loud dining room", "Twelve chairs. None of them match.", "sofa"],
        ["The small bedroom", "Storage in the walls, calm everywhere else.", "bed"],
        ["The entrance", "A place for keys, shoes and second thoughts.", "arch"],
      ]),
      words("How we think", "A finished room should look like *you lived there first* and the furniture turned up later.", "alt"),
      steps("Process", "From tape measure to *tea*", [
        ["Listen", "Two hours at your home. We mostly watch."],
        ["Draw", "Plans, samples and one honest budget."],
        ["Build", "Our carpenters, our site lead, weekly photos."],
        ["Settle", "We return after a month and move things."],
      ]),
      plans("Ways to work", "Start *small* if you like", [
        ["One room", "₹60,000", "design fee", ["Layout and lighting plan", "Furniture and fabric list", "Two revisions"]],
        ["Whole home", "₹180", "per sq ft", ["Full drawings and 3D views", "Site visits every week", "Styling day at the end"]],
        ["An afternoon", "₹9,000", "flat", ["Three-hour home visit", "Sketches on the spot", "A shopping list"]],
      ]),
      end("Plan my home", "Which room *annoys* you?", "Start there. The rest tends to follow.", "Request a visit", "ac", [
        ["The room", ["Kitchen", "Living", "Bedroom", "All of them"]],
        ["Timeline", ["Now", "3 months", "Just dreaming"]],
      ]),
    ],
  ),

  commonplace: build(
    "Commonplace",
    { f: ["unbounded", "outfit"], c: ["#f7f3ff", "#161330", "#ff4f79", "#38c9f2"], hs: 6.3, hm: 9.2, weight: 700, lead: 1.02, track: -0.05, radius: 28, look: "block", nav: "pill", fx: "skew" },
    "Co-living homes in four neighbourhoods",
    hero("center", {
      k: "Co-living for people new in town",
      t: "Your own room. *Shared* everything good.",
      p: "Furnished rooms, fast internet, a rooftop and housemates who label their milk.",
      b: ["Find a room", "Tour a house"],
      art: svg(1600, 620, `
        <circle data-a="float" cx="1330" cy="130" r="70" fill="#ffd23e"/>
        ${[["#ff4f79", 120, 210, 230], ["#38c9f2", 360, 110, 260], ["#ffd23e", 630, 250, 220], ["#7c5cff", 860, 60, 270], ["#2ed3a0", 1140, 190, 240], ["#ff8a3d", 1390, 280, 150]].map(([c, x, y, w], i) => {
          const [X, Y, W] = [Number(x), Number(y), Number(w)];
          return `<g data-a="grow"><rect x="${X}" y="${Y}" width="${W}" height="${620 - Y}" fill="${c}" stroke="var(--ink)" stroke-width="8"/>${windows(X + 28, Y + 40, Math.floor((W - 30) / 70), 5, 40, 52, 70, 92, i % 2 ? "#fff" : "#161330")}</g>`;
        }).join("")}
        <g data-a="drift"><path d="M60 150h150M110 176h130" stroke="var(--ink)" stroke-width="8" stroke-linecap="round"/></g><path d="M900 60v-40h130v40" fill="none" stroke="var(--ink)" stroke-width="8"/>${times(6, (i) => `<circle data-a="pulse" cx="${880 + i * 44}" cy="${38 + Math.abs(i - 2.5) * -5 + 12}" r="9" fill="#ffd23e" stroke="var(--ink)" stroke-width="4"/>`)}`, "xMidYMin slice"),
    }),
    [
      ticker(["No brokerage", "Move in with a suitcase", "Two-week notice", "Bills included"], "alt"),
      cards("Houses", "Pick a *neighbourhood*", [
        ["The Printworks", "Old press, new kitchens. Nine minutes to the metro.", "From ₹18,500 a month", "mill"],
        ["Garden Row", "Low-rise, leafy, suspiciously good mangoes.", "From ₹16,000 a month", "house"],
        ["Sky Nine", "Ninth floor rooftop. Yes, there's a lift.", "From ₹22,000 a month", "tower"],
      ]),
      bento("Included", "One price. *Actually* everything.", "key", [
        ["A room with a lock", "Bed, desk, wardrobe, blackout curtains."],
        ["300 Mbps", "And a backup line for Monday calls."],
        ["Cleaning", "Twice a week. Dishes are on you."],
        ["Laundry", "Free machines, app tells you when it's done."],
        ["Sunday supper", "Somebody cooks. Everybody shows up."],
      ], "ac"),
      steps("Moving in", "Keys in *three days*", [
        ["Tour", "In person or on video, any evening."],
        ["Meet", "Coffee with the house. Both sides decide."],
        ["Move", "One month deposit, one page agreement."],
      ]),
      end("Find a room", "Come see the *rooftop*", "Tell us when you land. We'll line up two houses.", "Book my tour", "alt", [
        ["Moving", ["This month", "Next month", "Later"]],
        ["Room", ["Private", "Private with bath", "Twin"]],
      ]),
    ],
  ),

  "girder-and-sons": build(
    "Girder & Sons",
    { f: ["archivo", "archivo"], c: ["#ffc400", "#15130c", "#15130c", "#e8452c"], hs: 10.6, hm: 14, weight: 900, lead: 0.84, track: -0.05, upper: true, look: "print", nav: "bar", fx: "skew" },
    "Licensed civil contractors",
    hero("poster", {
      k: "Construction, structure, site management",
      t: "We build it once.",
      p: "Warehouses, schools and four-storey homes. Fixed drawings, weekly reports, and a site you can visit any day without calling first.",
      b: ["Get an estimate", "What we build"],
      art: svg(1200, 560, `
        <rect width="1200" height="560" fill="#15130c"/>
        <g stroke="#3a3522" stroke-width="2">${times(30, (i) => `<path d="M${i * 42} 0v560"/>`)}${times(14, (i) => `<path d="M0 ${i * 42}h1200"/>`)}</g>
        <g fill="none" stroke="#ffc400" stroke-width="12"><path data-a="draw" d="M120 560V200h420v360M120 320h420M120 440h420M260 200v360M400 200v360"/><path data-a="draw" d="M120 320l140 120M260 320l-140 120M400 320l140 120M540 320L400 440" stroke-width="5"/></g>
        <g stroke="#fff" stroke-width="9" fill="none"><path d="M800 560V60M760 560h80M800 60L640 120M800 60l280 60M580 120h560"/><path d="M800 120v440M820 160l-40 50 40 50-40 50 40 50-40 50 40 50-40 50" stroke-width="4"/></g>
        <g data-a="sway"><path d="M1020 120v150" stroke="#fff" stroke-width="5"/><rect x="930" y="270" width="180" height="46" fill="#e8452c"/><path d="M930 270l90-40 90 40" fill="none" stroke="#fff" stroke-width="4"/></g>
        <rect x="770" y="130" width="64" height="60" fill="#ffc400"/><path d="M0 548h1200" stroke="#ffc400" stroke-width="24" stroke-dasharray="46 30"/>`),
    }),
    [
      index("Projects", "Recent pours", [
        ["Dry port warehouse", "62,000 sq ft, steel frame", "14 months"],
        ["Hillcrest primary school", "Three blocks, rain-proof playground", "11 months"],
        ["Four homes, one plot", "RCC frame, shared courtyard", "16 months"],
        ["Cold store extension", "Insulated panel, live site", "5 months"],
        ["Temple road footbridge", "Single span, night works", "7 weeks"],
      ]),
      steps("Method", "No surprises, in order", [
        ["Survey", "Soil, services, neighbours. Before any price."],
        ["Fix", "One drawing set, one bill of quantities, signed."],
        ["Build", "Daily log, weekly report, monthly invoice."],
        ["Hand over", "Snag list closed. Twelve months' cover."],
      ], "alt"),
      duo("Safety", "Everyone goes home", "Each site has a named safety lead with the authority to stop work. They use it.", ["Helmets, harness and lit walkways from day one", "Toolbox talk every morning at 8", "Open logbook at the gate"], "crane", "", 3),
      table("Capacity", "What we can take on", [
        ["Type", "Size", "Typical time", "Starts from"],
        ["Independent home", "Up to G+4", "9 to 14 months", "₹2,100 per sq ft"],
        ["Commercial shell", "Up to 80,000 sq ft", "10 to 18 months", "₹1,750 per sq ft"],
        ["Structural repair", "Any", "2 to 12 weeks", "By survey"],
      ]),
      end("Estimate", "Send us the plot", "Site visit within four working days. The first estimate is free.", "Request a visit", "ac", [
        ["Building a", ["Home", "Warehouse", "School", "Repair"]],
        ["Drawings", ["Ready", "In progress", "Not yet"]],
      ]),
    ],
  ),

  parley: build(
    "Parley AI",
    { f: ["geologica", "geologica"], c: ["#f1f0ea", "#191a17", "#2438ff", "#c8f04b"], hs: 6.9, hm: 12, weight: 500, lead: 0.98, track: -0.055, radius: 20, look: "soft", nav: "pill", fx: "words" },
    "Support software for small teams",
    hero("split", {
      k: "An AI assistant for customer support",
      t: "Answers in your voice, *at 3 AM*",
      p: "Parley reads your help docs, learns how you speak and replies in eleven languages. When it isn't sure, it asks you.",
      b: ["Try it free", "See it work"],
      art: svg(800, 820, `
        <rect width="800" height="820" fill="#2438ff"/><g data-a="spin"><circle cx="400" cy="410" r="470" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2" stroke-dasharray="4 18"/><circle cx="400" cy="410" r="360" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2" stroke-dasharray="4 14"/></g>
        <g transform="translate(60 58) scale(0.85)"><g font-family="var(--fb)" font-size="27" font-weight="500">
        <g data-a="pop"><rect x="70" y="120" width="470" height="104" rx="30" fill="#fff"/><text x="104" y="164" fill="#191a17">Hi! My parcel says delivered</text><text x="104" y="198" fill="#191a17">but it isn't here.</text></g>
        <g data-a="pop"><rect x="210" y="256" width="520" height="140" rx="30" fill="#c8f04b"/><text x="246" y="302" fill="#191a17">Sorry about that. The driver left</text><text x="246" y="336" fill="#191a17">it with your neighbour at no. 12.</text><text x="246" y="370" fill="#191a17">Shall I send you the photo?</text></g>
        <g data-a="pop"><rect x="70" y="428" width="250" height="72" rx="30" fill="#fff"/><text x="104" y="473" fill="#191a17">Yes please!</text></g>
        <g data-a="pop"><rect x="390" y="532" width="340" height="180" rx="30" fill="#fff"/><rect x="408" y="550" width="304" height="144" rx="18" fill="#d5dcff"/><path d="M430 694v-76l66-44 66 44v76z" fill="#191a17"/><rect x="596" y="630" width="70" height="64" rx="6" fill="#e0a35d"/><path d="M631 630v64" stroke="#fff" stroke-width="6"/></g></g>
        <g fill="#fff">${times(3, (i) => `<circle data-a="pulse" cx="${92 + i * 30}" cy="760" r="9"/>`)}</g></g>`),
      x: ["Set up in an hour", "No card needed"],
    }),
    [
      bento("Features", "It's good at the *boring* bits", "chat", [
        ["Learns from what you have", "Point it at your docs, past tickets and returns policy. It reads all night."],
        ["Knows when to stop", "Low confidence goes to a person, with a draft."],
        ["Eleven languages", "Including the mixed ones people really type."],
        ["Takes action", "Refunds, address changes, order lookups."],
        ["Shows its source", "Every answer links to the line it used."],
      ]),
      steps("Set up", "Live by *lunch*", [
        ["Connect", "Email, chat widget and WhatsApp."],
        ["Teach", "Add links. Answer ten sample questions."],
        ["Watch", "It drafts, you approve."],
        ["Let go", "Turn on auto-reply for the topics you trust."],
      ], "alt"),
      words("Our rule", "It should never *pretend* to be a person, never guess about money, and always know who to ask."),
      plans("Pricing", "Pay for *answers*, not seats", [
        ["Solo", "₹0", "up to 100 answers", ["One inbox", "Two languages", "Parley badge"]],
        ["Team", "₹3,900", "per month", ["2,000 answers", "All channels and languages", "Actions and approvals"]],
        ["Company", "Custom", "let's talk", ["Unlimited answers", "Single sign-on", "Your data region"]],
      ]),
      end("Try free", "Give it your *hardest* question", "Paste a link to your help page and see what it says.", "Start free", "ac"),
    ],
  ),

  "palisade-security": build(
    "Palisade Security",
    { f: ["sora", "sora"], c: ["#0b1020", "#e9eefc", "#ff3d5a", "#3f6bff"], hs: 6.6, hm: 10.6, weight: 600, lead: 1, track: -0.05, radius: 6, look: "glass", nav: "bar", fx: "chars" },
    "Monitoring from two operations centres",
    hero("full", {
      k: "Managed cyber security",
      t: "Quiet nights are the *product*",
      p: "We watch your systems around the clock and wake up so you don't. Small businesses first.",
      b: ["Check my exposure", "What we watch"],
      art: svg(1600, 900, `
        <defs><radialGradient id="ps1"><stop stop-color="#1c2b66"/><stop offset="1" stop-color="#0b1020" stop-opacity="0"/></radialGradient></defs>
        <circle cx="1080" cy="400" r="620" fill="url(#ps1)"/>
        <g fill="none" stroke="#3f6bff">${[110, 200, 290, 380].map((r) => `<circle cx="1080" cy="400" r="${r}" stroke-opacity=".45" stroke-width="2"/>`).join("")}<path d="M700 400h760M1080 20v760" stroke-opacity=".3" stroke-width="2"/></g>
        <g data-a="spin"><circle cx="1080" cy="400" r="380" fill="none"/><path d="M1080 400V20a380 380 0 0 1 269 111z" fill="#3f6bff" opacity=".32"/><path d="M1080 400V20" stroke="#8fa8ff" stroke-width="3"/></g>
        ${[[1180, 250], [930, 300], [1260, 480], [1010, 560], [860, 470]].map(([x, y]) => `<circle data-a="pulse" cx="${x}" cy="${y}" r="9" fill="#8fa8ff"/>`).join("")}
        <g data-a="pulse"><circle cx="1240" cy="300" r="34" fill="#ff3d5a" opacity=".3"/><circle cx="1240" cy="300" r="13" fill="#ff3d5a"/></g><path data-a="draw" d="M1254 290l70-70h150" fill="none" stroke="#ff3d5a" stroke-width="3"/><text x="1330" y="206" fill="#ff8296" font-family="var(--fb)" font-size="19" font-weight="600">Blocked, 02:14</text>`),
      x: ["24-hour monitoring", "Plain-language reports", "Month-to-month"],
    }),
    [
      cards("Coverage", "Five doors people *forget* to lock", [
        ["Email", "Fake invoices, strange logins, forwarding rules nobody set.", "Most common way in", "lock"],
        ["Laptops", "Lost, shared, out of date. We see and patch them all.", "Windows, macOS, Linux", "shield"],
        ["Cloud", "Public folders and old admin accounts, closed within the hour.", "All major providers", "nodes"],
      ]),
      table("A night shift", "While you were *asleep*", [
        ["Time", "What happened", "What we did", "You needed to"],
        ["00:40", "Login from a new country", "Paused the account", "Nothing"],
        ["02:14", "Malware in an attachment", "*Blocked and removed*", "Nothing"],
        ["03:52", "Backup failed", "Restarted, then checked it", "Nothing"],
        ["06:30", "Shift report written", "Sent to your inbox", "Read it with coffee"],
      ], "", "A sample night, to show what a report looks like."),
      steps("Start", "Covered in *five days*", [
        ["Scan", "We look at what attackers can already see."],
        ["Fix", "The ten worst things, together, in one call."],
        ["Watch", "Agents installed. The night shift begins."],
      ], "alt"),
      faq("Questions", "Straight *answers*", [
        ["We're only twelve people. Why would anyone attack us?", "Most attacks are automatic. They look for open doors, not company names."],
        ["Will it slow our laptops down?", "You shouldn't notice it. If someone does, we tune it the same day."],
        ["What happens if we are breached?", "A named person calls you, isolates the problem, and stays until you're running again."],
      ]),
      end("Check exposure", "See what they *see*", "A free outside-in report on your domain. No sales call attached.", "Request my report", "ac"),
    ],
  ),

  tillo: build(
    "Tillo",
    { f: ["redhat", "redhat"], c: ["#0a4b3c", "#f1ffe8", "#c6ff5e", "#ff9e6d"], hs: 8.8, hm: 14.5, weight: 900, lead: 0.9, track: -0.055, radius: 26, look: "soft", nav: "bar", fx: "skew" },
    "Demo product. Not a bank or payment service.",
    hero("diag", {
      k: "One account for shopkeepers",
      t: "Money in. Maths *done.*",
      p: "Take payments, pay suppliers and see tonight's profit before the shutter comes down.",
      b: ["Open an account", "See the app"],
      art: svg(1000, 900, `
        <rect width="1000" height="900" fill="#c6ff5e"/>
        <g data-a="spin"><circle cx="560" cy="460" r="350" fill="none" stroke="#0a4b3c" stroke-width="60" stroke-dasharray="120 70" opacity=".14"/></g>
        <g data-a="float"><g transform="rotate(8 560 460)"><rect x="400" y="110" width="350" height="690" rx="54" fill="#072e25"/><rect x="418" y="128" width="314" height="654" rx="40" fill="#f1ffe8"/><g font-family="var(--fb)" fill="#0a4b3c"><text x="450" y="200" font-size="20" font-weight="600">Today</text><text x="450" y="256" font-size="50" font-weight="900">₹18,420</text><rect x="450" y="282" width="150" height="34" rx="17" fill="#c6ff5e"/><text x="466" y="306" font-size="18" font-weight="700">₹3,150 profit</text></g>
        ${times(7, (i) => `<rect data-a="grow" x="${450 + i * 37}" y="${470 - [50, 76, 64, 104, 90, 124, 108][i]}" width="25" height="${[50, 76, 64, 104, 90, 124, 108][i]}" rx="8" fill="${i === 5 ? "#ff9e6d" : "#0a4b3c"}"/>`)}
        ${[["Milk supplier", "-₹2,400"], ["UPI, counter", "+₹180"], ["Card, counter", "+₹640"]].map(([a, b], i) => `<g font-family="var(--fb)" fill="#0a4b3c" font-size="20"><circle cx="468" cy="${532 + i * 70}" r="20" fill="#d7f2c8"/><text x="502" y="${539 + i * 70}" font-weight="600">${a}</text><text x="702" y="${539 + i * 70}" font-weight="800" text-anchor="end">${b}</text></g>`).join("")}</g></g>
        <g data-a="float"><g transform="rotate(-14 300 620)"><rect x="170" y="540" width="290" height="184" rx="24" fill="#ff9e6d"/><rect x="170" y="584" width="290" height="36" fill="#072e25"/><circle cx="412" cy="680" r="22" fill="#f1ffe8"/></g></g>
        ${[[860, 210, 56], [900, 660, 40], [330, 190, 44]].map(([x, y, r]) => `<g data-a="float"><circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23e" stroke="#072e25" stroke-width="7"/><text x="${x}" y="${y + r * 0.36}" font-size="${r}" font-weight="900" text-anchor="middle" fill="#072e25">₹</text></g>`).join("")}`),
    }),
    [
      ticker(["UPI", "Cards", "Invoices", "Payroll", "GST-ready reports"]),
      bento("The app", "Everything after the *beep*", "chart", [
        ["Tonight's profit", "Sales minus stock, rent and wages, worked out as you go."],
        ["Supplier bills", "Snap it. Schedule it. Forget it."],
        ["Staff pay", "Attendance in, salaries out on the first."],
        ["GST file", "One button, one file, one happy accountant."],
        ["Two phones, one till", "You see the counter from anywhere."],
      ]),
      duo("Security", "Locked like a *shutter*", "Every payment above your limit needs a second yes, from your phone, with your face.", ["Set a limit for each person", "Freeze cards in one tap", "Alerts for anything unusual"], "lock", "alt"),
      plans("Pricing", "Cheaper than a *calculator*", [
        ["Stall", "₹0", "forever", ["UPI and QR payments", "Daily profit view", "One phone"]],
        ["Shop", "₹299", "per month", ["Cards and invoices", "Supplier bills", "Five people"]],
        ["Chain", "₹1,499", "per month", ["Unlimited shops", "Payroll", "Your accountant's login"]],
      ]),
      end("Open account", "Close the till, *open the app*", "Ten minutes with your phone and your shop papers.", "Get started", "ac"),
    ],
  ),

  bytehook: build(
    "bytehook",
    { f: ["martian", "martian"], c: ["#16130f", "#f3e9d9", "#ffa71a", "#7fd6a3"], hs: 5.4, hm: 8.6, weight: 600, lead: 1.08, track: -0.07, look: "line", nav: "bar", fx: "chars" },
    "Built by developers who got paged too often",
    hero("split", {
      k: "Webhook delivery for developers",
      t: "Send it once. It *arrives.*",
      p: "Retries, signatures, logs and replay for every event you send. One API call, no queue to babysit.",
      b: ["Read the quickstart", "Why it exists"],
      art: svg(820, 780, `
        <rect x="0" y="0" width="820" height="780" fill="#241f18"/><rect width="820" height="54" fill="#332c22"/>${["#ff6b57", "#ffa71a", "#7fd6a3"].map((c, i) => `<circle cx="${34 + i * 30}" cy="27" r="8" fill="${c}"/>`).join("")}
        <g font-family="var(--fb)" font-size="21" fill="#f3e9d9">${[
          ['<tspan fill="#8f8371">$</tspan> bytehook send order.paid', 0],
          ['<tspan fill="#7fd6a3">queued</tspan>    evt_71c9  3 endpoints', 1],
          ['<tspan fill="#7fd6a3">200</tspan>  42ms   shop.example', 2],
          ['<tspan fill="#7fd6a3">200</tspan>  61ms   ledger.example', 3],
          ['<tspan fill="#ff6b57">503</tspan>  --     mailer.example', 4],
          ['<tspan fill="#ffa71a">retry</tspan> in 5s   attempt 2', 5],
          ['<tspan fill="#ffa71a">retry</tspan> in 25s  attempt 3', 6],
          ['<tspan fill="#7fd6a3">200</tspan>  88ms   mailer.example', 7],
          ['<tspan fill="#7fd6a3">done</tspan>  3 of 3 delivered', 8],
        ].map(([t, i]) => `<g data-a="type"><text x="34" y="${114 + Number(i) * 48}" xml:space="preserve">${t}</text></g>`).join("")}<rect data-a="pulse" x="34" y="524" width="14" height="26" fill="#ffa71a"/></g>
        <g fill="none" stroke="#ffa71a" stroke-width="3"><path data-a="draw" d="M34 690h120l30-60 40 110 34-80 24 30h500"/></g>`, "xMinYMid slice"),
      x: ["5,000 events free", "Open-source SDKs"],
    }),
    [
      cards("Features", "The parts you'd *rather not* write", [
        ["Retries with patience", "Backs off for up to three days, then tells you politely.", "Configurable per endpoint", "route"],
        ["Signed by default", "Every payload carries a timestamped signature.", "Rotate keys without downtime", "lock"],
        ["Replay anything", "Pick an event, an hour or a whole bad Tuesday.", "Kept for 30 days", "gear"],
      ]),
      table("Limits", "Numbers, *not* adjectives", [
        ["", "Free", "Pro", "Scale"],
        ["Events per month", "5,000", "500,000", "Custom"],
        ["Endpoints", "3", "Unlimited", "Unlimited"],
        ["Log history", "3 days", "30 days", "1 year"],
        ["Price", "₹0", "*₹1,900 a month*", "Talk to us"],
      ], "alt"),
      steps("Quickstart", "Four lines, *honestly*", [
        ["Install", "npm, pip, gem or plain HTTP."],
        ["Register", "Tell us where events should go."],
        ["Send", "One call with a name and a payload."],
        ["Sleep", "We'll keep knocking until someone answers."],
      ]),
      words("Why", "Every team writes a webhook queue. Every team *regrets* it around the second outage."),
      end("Quickstart", "Get your first *200*", "Free up to 5,000 events a month. No card, no call.", "Create an API key", "ac"),
    ],
  ),
};
