import {
  bento, build, cards, duo, end, faq, hero, index, menu, pan, plans, steps, svg, table, ticker, times, words,
} from "./kit";

export const learnTravel: Record<string, string> = {
  "commit-school": build(
    "Commit School",
    { f: ["space", "space"], c: ["#f5f5ef", "#101820", "#00a35c", "#ffb3e6"], hs: 8.4, hm: 13, weight: 600, lead: 0.92, track: -0.065, look: "print", nav: "bar", fx: "chars" },
    "Evening classes, online and on campus",
    hero("split", {
      k: "A sixteen-week coding school",
      t: "Learn it by *shipping* it",
      p: "Nights and weekends. You build four real apps, break them, fix them, and show them to strangers.",
      b: ["Apply for a place", "The syllabus"],
      art: svg(820, 800, `
        <rect width="820" height="800" fill="#ffb3e6"/>${times(17, (i) => `<path d="M${i * 51} 0v800M0 ${i * 51}h820" stroke="#101820" stroke-opacity=".1" stroke-width="2"/>`)}
        <g transform="translate(70 80) scale(0.8)"><g fill="none" stroke="#101820" stroke-width="10" stroke-linecap="round"><path data-a="draw" d="M190 740V70"/><path data-a="draw" d="M190 640c0-90 190-60 190-160V330c0-90-190-70-190-150"/><path data-a="draw" d="M380 480c0-70 190-60 190-140V210"/></g>
        ${[[190, 700, "#101820", "start"], [190, 560, "#00a35c", "hello, page"], [380, 440, "#ffd23e", "first bug"], [570, 300, "#5b6bff", "it works?"], [190, 120, "#00a35c", "shipped"]].map(([x, y, c, t]) => `<g data-a="pop"><circle cx="${x}" cy="${y}" r="27" fill="${c}" stroke="#101820" stroke-width="9"/></g><g data-a="pop"><rect x="${Number(x) + 46}" y="${Number(y) - 28}" width="${String(t).length * 16 + 38}" height="56" fill="#fff" stroke="#101820" stroke-width="5"/><text x="${Number(x) + 64}" y="${Number(y) + 9}" font-family="var(--fb)" font-size="27" font-weight="600" fill="#101820">${t}</text></g>`).join("")}</g>`),
      x: ["24 students per group", "Three evenings a week"],
    }),
    [
      index("Syllabus", "Sixteen weeks, *four* apps", [
        ["A page with your name on it", "HTML, CSS, Git", "Weeks 1 to 3"],
        ["A to-do list that syncs", "JavaScript, APIs", "Weeks 4 to 7"],
        ["A shop with a working till", "React, databases", "Weeks 8 to 12"],
        ["Something nobody asked for", "Your idea, your users", "Weeks 13 to 16"],
      ]),
      table("Timetable", "A normal *week*", [
        ["Day", "What", "Where", "Hours"],
        ["Tuesday", "Live class", "Online", "7 to 9 PM"],
        ["Thursday", "Pair lab", "Online", "7 to 9 PM"],
        ["Saturday", "Build day", "*On campus*", "10 AM to 4 PM"],
      ], "alt"),
      duo("Teaching", "Stuck is *part of it*", "Mentors answer within the hour on class nights. They'll ask what you tried before they help, and that's the lesson.", ["One mentor for every six students", "Code reviewed every week", "Recordings if you miss a night"], "code"),
      plans("Fees", "Pay how it *suits*", [
        ["Upfront", "₹68,000", "save ₹8,000", ["Full programme", "Laptop loan if needed", "Full refund in week one"]],
        ["Monthly", "₹19,000", "for 4 months", ["Full programme", "No interest", "Stop any month"]],
        ["Bursary", "₹0", "four places", ["By short essay", "Same class, same mentors", "Decided by week before"]],
      ]),
      end("Apply", "Week one starts with *hello*", "The form takes ten minutes. No test, no coding needed.", "Start my application", "ac", [
        ["I've coded", ["Never", "A little", "Plenty"]],
        ["I'd join", ["Online", "On campus", "Both"]],
      ]),
    ],
  ),

  "tiny-orchard": build(
    "Tiny Orchard",
    { f: ["baloo", "baloo"], c: ["#fff6c9", "#3a2358", "#f0484f", "#4fbf8b"], hs: 9.2, hm: 14.5, weight: 700, lead: 0.9, track: -0.035, radius: 36, look: "soft", nav: "pill", fx: "zoom" },
    "A preschool with a real garden",
    hero("ledger", {
      k: "Preschool for ages 2 to 5",
      t: "Muddy knees, *big* ideas",
      p: "Mornings outdoors, stories after snack, and a tortoise called Biscuit. Eight children to every teacher.",
      b: ["Visit a morning", "Our day"],
      art: svg(1600, 540, `
        <rect width="1600" height="540" fill="#a9e3ff"/><g data-a="spin"><circle cx="1400" cy="120" r="66" fill="#ffc93c"/>${times(12, (i) => `<rect x="1392" y="14" width="16" height="34" rx="8" fill="#ffc93c" transform="rotate(${i * 30} 1400 120)"/>`)}</g>
        <g data-a="drift" fill="#fff"><path d="M180 130a44 44 0 0 1 84-14 36 36 0 0 1 54 30 28 28 0 0 1-6 56H192a37 37 0 0 1-12-72zM900 90a34 34 0 0 1 64-10 28 28 0 0 1 42 22 22 22 0 0 1-4 44h-94a28 28 0 0 1-8-56z"/></g>
        <path d="M0 400c260-90 520-40 800-60s540-60 800 20v180H0z" fill="#7fd18f"/><path d="M0 460c400-50 1100-30 1600 0v80H0z" fill="#4fbf8b"/>
        ${[[260, 1], [620, 1.25], [1080, 1.05]].map(([x, s], k) => `<g data-a="sway"><g transform="translate(${x} 440) scale(${s})"><path d="M-16 0c8-70 6-110 0-170h36c-8 60-8 100 0 170z" fill="#8a5a36"/><circle cy="-210" r="96" fill="${["#2e9e6b", "#3cae78", "#2e9e6b"][k]}"/><circle cx="-70" cy="-170" r="58" fill="#4fbf8b"/><circle cx="74" cy="-176" r="62" fill="#4fbf8b"/>${[[-50, -220], [20, -260], [60, -180], [-10, -180], [-84, -160]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="15" fill="#f0484f"/>`).join("")}</g></g>`).join("")}
        ${[[430, "#f0484f", "#8c5a36"], [820, "#7c5cff", "#f2c49b"], [920, "#ffc93c", "#5b3a24"], [1320, "#ff8ac2", "#c98a5e"]].map(([x, c, f]) => `<g data-a="float"><path d="M${x} 400l-34 94h68z" fill="${c}"/><circle cx="${x}" cy="372" r="32" fill="${f}"/><circle cx="${Number(x) - 10}" cy="370" r="4" fill="#3a2358"/><circle cx="${Number(x) + 10}" cy="370" r="4" fill="#3a2358"/><path d="M${Number(x) - 9} 381q9 9 18 0M${Number(x) - 24} 426l-30-26M${Number(x) + 24} 426l30-26" fill="none" stroke="#3a2358" stroke-width="5" stroke-linecap="round"/></g>`).join("")}
        <g data-a="drift"><path d="M1150 500a50 40 0 0 1 100 0z" fill="#a8763e"/><circle cx="1262" cy="486" r="15" fill="#d9b36b"/></g>`, "xMidYMax slice"),
    }),
    [
      steps("Our day", "Morning, in *order*", [
        ["8:30 Hello circle", "One song, one feeling, one weather report."],
        ["9:00 Garden", "Dig, water, look for Biscuit."],
        ["10:30 Snack", "Fruit they washed themselves."],
        ["11:00 Story corner", "Same book again. That's fine."],
      ]),
      cards("Groups", "Growing *up*", [
        ["Seedlings", "Ages 2 to 3. Soft toys, short mornings.", "8:30 to 11:30", "leaf"],
        ["Saplings", "Ages 3 to 4. Paint, sand and first friendships.", "8:30 to 12:30", "flower"],
        ["Little trees", "Ages 4 to 5. Letters, numbers, big questions.", "8:30 to 1:30", "book"],
      ], "ac"),
      bento("The place", "Built at *knee height*", "blocks", [
        ["A garden you can eat", "Tomatoes, mint, beans and one hopeful mango tree."],
        ["Low windows", "So everyone sees the bus."],
        ["Nap loft", "Twelve beds, one lullaby."],
        ["Safe gate", "Named pick-up only, every time."],
        ["Daily note", "One photo, one sentence."],
      ]),
      faq("Parents ask", "Before the *first day*", [
        ["What if my child cries?", "Most do, for a few minutes. Stay as long as you need in the first week."],
        ["Do they need to be toilet trained?", "Not for Seedlings. We'll work on it together."],
        ["Can you manage allergies?", "Yes. The kitchen is nut-free and each child's list is on the snack table."],
      ], "alt"),
      end("Visit", "Come and meet *Biscuit*", "Visits are on Wednesday mornings. Wear shoes you don't love.", "Book a visit", "", [
        ["My child is", ["2", "3", "4", "5"]],
        ["We'd start", ["This term", "Next term", "Next year"]],
      ]),
    ],
  ),

  "quarter-rest": build(
    "Quarter Rest",
    { f: ["bodoni", "dmsans"], c: ["#f7f1f1", "#1c1014", "#c8102e", "#f3b8bd"], hs: 11.6, hm: 17, weight: 500, lead: 0.86, track: -0.055, italic: true, look: "print", nav: "center", fx: "lines" },
    "Music school, three flights up",
    hero("full", {
      k: "Piano, strings, voice and tabla",
      t: "Play it *badly* first",
      p: "One-to-one lessons for adults and children. Our teachers have heard worse, and it was them.",
      b: ["Try a lesson", "Instruments"],
      art: svg(1600, 900, `
        <rect width="1600" height="900" fill="#f3b8bd"/>
        <circle data-a="par" cx="1230" cy="300" r="250" fill="#c8102e"/>
        <g fill="none" stroke="#1c1014" stroke-width="5">${times(5, (i) => `<path data-a="draw" d="M-40 ${250 + i * 44}C360 ${90 + i * 44} 620 ${430 + i * 40} 980 ${260 + i * 42}S1420 ${120 + i * 48} 1660 ${230 + i * 44}"/>`)}</g>
        ${[[180, 270, 0], [380, 250, 1], [560, 330, 0], [760, 350, 1], [980, 300, 0], [1180, 250, 1], [1400, 260, 0]].map(([x, y, f]) => `<g data-a="float"><ellipse cx="${x}" cy="${Number(y) + 90}" rx="38" ry="28" fill="#1c1014" transform="rotate(-18 ${x} ${Number(y) + 90})"/><path d="M${Number(x) + 34} ${Number(y) + 82}v-150${f ? "c10 40 56 46 46 96" : ""}" fill="none" stroke="#1c1014" stroke-width="9"/></g>`).join("")}
        <g><rect y="640" width="1600" height="260" fill="#fff"/>${times(20, (i) => `<rect x="${i * 80}" y="640" width="80" height="260" fill="#fff" stroke="#1c1014" stroke-width="4"/>`)}${times(20, (i) => ([0, 1, 3, 4, 5].includes(i % 7) ? `<rect x="${i * 80 + 54}" y="640" width="52" height="160" fill="#1c1014"/>` : ""))}</g>`),
    }),
    [
      cards("Instruments", "What would you like to *annoy* the neighbours with?", [
        ["Piano", "Two uprights and a patient grand.", "From age 5", "keys"],
        ["Voice", "Hindustani, pop, or just louder.", "From age 10", "mic"],
        ["Strings", "Violin, guitar and cello.", "From age 7", "note"],
        ["Tabla", "Hands first, counting later.", "From age 8", "sound"],
      ]),
      steps("Lessons", "From *one note* to one song", [
        ["Hear it", "We listen before we read."],
        ["Try it", "Slowly, with one hand."],
        ["Own it", "Choose a song you really like."],
        ["Share it", "Term concert. Cake regardless."],
      ], "alt"),
      menu("Fees", "Per *lesson*", [
        ["Thirty minutes", "Best for under tens", "₹500"],
        ["Forty-five minutes", "The usual", "₹700"],
        ["One hour", "Exams and adults", "₹900"],
        ["Pairs", "Two friends, one teacher, each", "₹450"],
      ], "", "Paid monthly. Miss one with a day's notice and we'll move it."),
      words("Practice", "Ten minutes a day beats two hours on *Sunday*."),
      end("Try a lesson", "Sit down and *press something*", "The first half hour is free. Instruments provided.", "Book my free lesson", "ac", [
        ["Instrument", ["Piano", "Voice", "Strings", "Tabla"]],
        ["For", ["Me", "My child", "Both"]],
      ]),
    ],
  ),

  samvaad: build(
    "Samvaad",
    { f: ["rozha", "outfit"], c: ["#1746d1", "#fff4e2", "#ffbe2e", "#ff7a59"], hs: 10.4, hm: 15.5, lead: 0.92, track: -0.02, radius: 14, look: "soft", nav: "bar", fx: "words" },
    "Small classes in nine Indian languages",
    hero("orbit", {
      k: "Learn the language next door",
      t: "Say it like *home*",
      p: "Speak to your landlord, your in-laws or your grandmother. Conversation from the first hour.",
      b: ["Pick a language", "How classes work"],
      art: svg(1600, 900, `
        <g fill="none" stroke="#fff4e2" stroke-opacity=".22" stroke-width="3"><ellipse cx="800" cy="450" rx="720" ry="390"/><ellipse cx="800" cy="450" rx="560" ry="300"/></g>
        ${[["अ", 170, 190, "#ffbe2e", 92], ["ಅ", 1400, 170, "#ff7a59", 98], ["அ", 110, 560, "#ff7a59", 80], ["অ", 1480, 560, "#ffbe2e", 82], ["అ", 330, 780, "#fff4e2", 70], ["അ", 1270, 790, "#fff4e2", 74], ["ગ", 430, 90, "#fff4e2", 54], ["ਅ", 1130, 80, "#fff4e2", 54]].map(([t, x, y, c, r]) => `<g data-a="float"><path d="M${Number(x) - Number(r) * 0.5} ${Number(y) + Number(r) * 0.7}l-${Number(r) * 0.25} ${Number(r) * 0.65} ${Number(r) * 0.8}-${Number(r) * 0.42}z" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><text x="${x}" y="${Number(y) + Number(r) * 0.32}" font-size="${Number(r) * 0.95}" text-anchor="middle" fill="#0d2a85" font-weight="700" font-family="Nirmala UI, Noto Sans, sans-serif">${t}</text></g>`).join("")}`),
    }),
    [
      ticker(["Hindi", "Kannada", "Tamil", "Telugu", "Bengali", "Malayalam", "Marathi", "Gujarati", "Punjabi"]),
      steps("Classes", "Talk first, *grammar* later", [
        ["Hour one", "Order tea. Ask the price. Say thank you."],
        ["Week four", "Tell a short story with the wrong endings."],
        ["Week ten", "Argue, politely, with an auto driver."],
      ]),
      table("Groups", "Starting *soon*", [
        ["Language", "Days", "Time", "Teacher", "Places"],
        ["Kannada, beginner", "Tue and Thu", "7 to 8 PM", "Vasudha", "3 left"],
        ["Tamil, beginner", "Mon and Wed", "8 to 9 PM", "Selvi", "5 left"],
        ["Bengali, beginner", "Saturday", "11 AM to 1 PM", "Rimi", "2 left"],
        ["Hindi, improver", "Tue and Thu", "8 to 9 PM", "Alok", "4 left"],
      ], "alt"),
      duo("Why us", "Six people and a *kettle*", "Classes are small enough that you can't hide, and friendly enough that you won't want to.", ["Taught by people who grew up speaking it", "A film night every month", "Voice notes between classes"], "chat", "", 1),
      end("Join", "Which *home* is it?", "Sit in on one class for free before you decide.", "Try one class", "ac", [
        ["Language", ["Kannada", "Tamil", "Hindi", "Bengali", "Another"]],
        ["Because of", ["Work", "Family", "Love", "Curiosity"]],
      ]),
    ],
  ),

  "hotel-parasol": build(
    "Hotel Parasol",
    { f: ["yeseva", "dmsans"], c: ["#ffe2d1", "#4a1830", "#e8543f", "#2f9c95"], hs: 8, hm: 13.5, lead: 0.94, track: -0.03, radius: 16, look: "line", nav: "center", fx: "lines" },
    "Nineteen rooms and one long pool",
    hero("frame", {
      k: "Seaside hotel, 19 rooms",
      t: "Do *nothing,* properly",
      p: "Breakfast until noon, striped umbrellas, and a front desk that will never ask about your plans.",
      b: ["Check dates", "See the rooms"],
      art: svg(1600, 900, `
        <rect width="1600" height="900" fill="#ffc7a3"/><circle data-a="par" cx="1160" cy="260" r="130" fill="#fff0c4"/>
        <path d="M0 520h1600v380H0z" fill="#2f9c95"/><g data-a="drift" stroke="#d7f3ee" stroke-width="7" stroke-linecap="round"><path d="M880 570h150M1180 600h210M980 640h90M1420 560h110"/></g>
        <path d="M0 610c400-50 900 10 1600-20v310H0z" fill="#f7d9a3"/>
        ${[[1030, 700, 1.15, "#e8543f"], [1380, 660, 0.85, "#4a1830"]].map(([x, y, s, c]) => `<g data-a="sway"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0-260V110" stroke="#4a1830" stroke-width="11" stroke-linecap="round"/><path d="M-230-120a230 180 0 0 1 460 0z" fill="#fff6ea"/><path d="M-230-120a230 180 0 0 1 98-146l28 146zM-40-120l0-178h80v178zM104-120l28-146a230 180 0 0 1 98 146z" fill="${c}"/><circle cy="-304" r="12" fill="#4a1830"/></g><g transform="translate(${Number(x) + 40} ${Number(y) + 90}) scale(${s})"><path d="M-40 40h240l70-100" fill="none" stroke="#4a1830" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M-20 40v40M170 40v40" stroke="#4a1830" stroke-width="11" stroke-linecap="round"/><path d="M-46 20h238l64-92 26 18-76 106H-46z" fill="${c}"/></g></g>`).join("")}
        <g data-a="drift"><g transform="translate(-250 14)"><path d="M1216 510h130l-22 28h-86z" fill="#4a1830"/><path d="M1280 400v104h-60zM1288 420v84h44z" fill="#fff6ea"/></g></g>
        <g data-a="float" fill="none" stroke="#4a1830" stroke-width="6" stroke-linecap="round"><path d="M860 190q18-22 36 0 18-22 36 0M960 130q14-18 28 0 14-18 28 0"/></g>`),
    }),
    [
      pan("Rooms", "Nineteen ways to *lie down*", [
        ["The Shell", "Small, cool, shuttered. Best sleep in the house. From ₹6,800.", "bed"],
        ["The Balcony", "Morning sun and room for two chairs. From ₹8,900.", "sun"],
        ["The Corner", "Windows on two sides, bath in the middle. From ₹12,400.", "arch"],
        ["The Roof", "One suite, own steps, all the stars. From ₹19,000.", "moon"],
      ]),
      words("The idea", "We don't have a spa, a gym or a programme. We have *shade.*", "alt"),
      menu("Kitchen", "Breakfast, until *noon*", [
        ["Appam and stew", "Coconut, potato, black pepper", "Included"],
        ["Eggs, however", "Say it at the hatch", "Included"],
        ["Cold mango, lime", "When the tree allows", "Included"],
        ["Fish of the morning", "Ask the board", "₹480"],
      ]),
      faq("Useful", "The only *rules*", [
        ["When is check-in?", "Two o'clock. Earlier if the room is ready, and it often is."],
        ["Are children welcome?", "Very. The shallow end is fenced and the kitchen does small plates."],
        ["Can you collect us?", "Yes, from the station or the airport. Tell us the number of bags."],
      ]),
      end("Check dates", "Bring a *book*", "Stay three nights or more and the last breakfast comes to bed.", "See what's free", "ac", [
        ["How long", ["2 nights", "3 nights", "A week"]],
        ["Who", ["Just me", "Two", "Family"]],
      ]),
    ],
  ),

  "treeline-treks": build(
    "Treeline Treks",
    { f: ["archivo", "hanken"], c: ["#e9eef2", "#17242e", "#e4572e", "#7aa5bd"], hs: 11.2, hm: 14.8, weight: 800, lead: 0.84, track: -0.055, upper: true, look: "line", nav: "bar", fx: "lines" },
    "Guided walks above 2,000 metres",
    hero("full", {
      k: "Himalayan treks, ten people at most",
      t: "Go where the *trees stop*",
      p: "Local guides, warm tents and an honest difficulty rating. If the weather turns, so do we.",
      b: ["Find a trek", "How we rate them"],
      art: svg(1600, 900, `
        <defs><linearGradient id="tt" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8fb9d1"/><stop offset="1" stop-color="#fbe3cf"/></linearGradient></defs><rect width="1600" height="900" fill="url(#tt)"/><circle data-a="par" cx="1180" cy="210" r="70" fill="#fff6e6"/>
        <g data-a="par"><path d="M0 560l210-200 130 110 220-290 190 250 130-120 200 220 190-190 330 260v300H0z" fill="#a9c3d1"/><path d="M560 180l96 126-50-12-34 40-40-46-40 20z" fill="#fff"/></g>
        <path d="M0 660l260-170 180 130 300-330 260 300 170-130 430 240v200H0z" fill="#5f8299"/><path d="M740 290l120 138-64-8-46 46-50-56-58 36z" fill="#fff"/>
        <g data-a="drift" fill="#fff" opacity=".75"><path d="M-60 470c160-40 280 20 420-6s240-20 340 10-160 40-340 34-420 30-420-38zM980 420c140-30 240 10 360-6s220 0 280 20-200 36-340 30-300 12-300-44z"/></g>
        <path d="M0 780c300-120 560-60 840-110s520-30 760 60v170H0z" fill="#2c4757"/>
        ${times(26, (i) => { const x = (i * 157) % 1600, h = 70 + ((i * 37) % 60), y = 760 + ((i * 53) % 90); return `<path d="M${x} ${y - h}l${h * 0.32} ${h}h-${h * 0.64}z" fill="${i % 2 ? "#17242e" : "#1f3440"}"/>`; })}
        <g data-a="pulse"><path d="M1060 690l56 70h-112z" fill="#e4572e"/><path d="M1060 712l18 48h-36z" fill="#ffd9a0"/></g><path data-a="draw" d="M200 850c200-60 360-40 500-110s120-190 40-250" fill="none" stroke="#e4572e" stroke-width="6" stroke-dasharray="4 14" stroke-linecap="round"/>`),
      x: ["Ten walkers per group", "Two guides", "Tents, food and permits included"],
    }),
    [
      index("Treks", "This *season*", [
        ["Rhododendron ridge", "Easy, 3,100 m, forest camps", "4 days"],
        ["Two lakes loop", "Moderate, 3,900 m, one cold swim", "6 days"],
        ["The long pass", "Hard, 4,700 m, snow until June", "9 days"],
        ["Winter tracks", "Moderate, 3,200 m, snowshoes", "5 days"],
      ]),
      table("Ratings", "What *hard* means", [
        ["Level", "Daily walk", "Climb", "You should be able to"],
        ["Easy", "4 to 5 hours", "Up to 400 m", "Walk 8 km on a Sunday"],
        ["Moderate", "6 hours", "Up to 700 m", "Climb 40 floors without stopping much"],
        ["Hard", "7 to 9 hours", "Up to 1,100 m", "Have done a moderate trek before"],
      ], "alt", "We turn people away from the hard ones. Kindly."),
      pan("Days", "Four days on the *ridge*", [
        ["Day 1, in", "Jeep to the last village. Tea. First camp by the stream.", "road"],
        ["Day 2, up", "Five hours through red flowers. Soup at the top.", "flower"],
        ["Day 3, out", "Summit before sunrise. Back for a late breakfast.", "peaks"],
        ["Day 4, down", "Sore knees, hot lunch, real shower.", "tent"],
      ]),
      cards("Pack", "Bring *less*", [
        ["We carry", "Tents, sleeping bags, food, first aid, oxygen.", "Included", "tent"],
        ["You carry", "Layers, water, a torch and one luxury.", "Under 7 kg", "leaf"],
        ["Leave", "Speakers. Plastic bottles. Deadlines.", "At home", "note"],
      ]),
      end("Find a trek", "How *high?*", "Tell us what you've walked before. We'll suggest one.", "Send me options", "ac", [
        ["Days", ["3 to 4", "5 to 6", "8 or more"]],
        ["Level", ["Easy", "Moderate", "Hard"]],
      ]),
    ],
  ),

  "slow-water": build(
    "Slow Water",
    { f: ["newsreader", "hanken"], c: ["#0f3d3a", "#f6f0dc", "#f2c14e", "#e98a6b"], hs: 9, hm: 14, weight: 400, lead: 0.94, track: -0.045, italic: true, radius: 10, look: "line", nav: "bar", fx: "blur" },
    "Four houseboats on the backwaters",
    hero("ledger", {
      k: "Backwater houseboats with a cook on board",
      t: "Eight knots is *too fast*",
      p: "Two nights through coconut country at walking pace. No engine after sunset, no schedule after lunch.",
      b: ["Choose a boat", "The route"],
      art: svg(1600, 560, `
        <rect width="1600" height="560" fill="#f2c14e"/><circle data-a="par" cx="520" cy="230" r="150" fill="#fff1c7"/>
        <g data-a="drift"><path d="M-100 300c200-50 400-20 600-40s500-30 700 0 300 10 600-10v120H-100z" fill="#4f8a6a"/></g>
        ${[[90, 1], [230, 0.8], [1290, 1.1], [1440, 0.85], [1560, 1]].map(([x, s]) => `<g data-a="sway"><g transform="translate(${x} 340) scale(${s})"><path d="M0 0C-10-90 10-160 0-240" fill="none" stroke="#1d3a2c" stroke-width="14"/><g fill="#1d5a40">${times(7, (i) => `<path d="M0-240c30-26 80-30 116 14-44-14-80-10-116-14z" transform="rotate(${i * 51 - 20} 0 -240)"/>`)}</g></g></g>`).join("")}
        <rect y="330" width="1600" height="230" fill="#17625c"/><g data-a="drift" stroke="#f6f0dc" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"><path d="M120 420h140M420 500h200M1180 450h190M1380 520h110M240 530h70"/></g>
        <g data-a="float"><path d="M560 360h620c60 0 96-30 120-76-16 96-70 150-160 150H650c-70 0-120-44-150-130 10 34 30 56 60 56z" fill="#3b2417"/><path d="M620 360c-20-120 40-190 130-190h280c90 0 130 70 120 190z" fill="#b98548"/><g stroke="#8a5a2b" stroke-width="5" fill="none"><path d="M640 280c160-30 340-30 500 0M660 230c140-26 320-26 460 0"/></g>${[690, 810, 930, 1050].map((x) => `<path d="M${x} 356v-44a26 26 0 0 1 52 0v44z" fill="#fff1c7"/>`).join("")}<path d="M1180 360V250M1150 258h66" stroke="#3b2417" stroke-width="8"/></g>
        <path d="M600 470h560" stroke="#f2c14e" stroke-opacity=".5" stroke-width="9" stroke-linecap="round" stroke-dasharray="70 34"/>`),
    }),
    [
      cards("Boats", "Four boats, *one* each", [
        ["Kingfisher", "One cabin. For two people and a lot of silence.", "₹14,000 a night", "boat"],
        ["Heron", "Two cabins and a hammock people fight over.", "₹21,000 a night", "wave"],
        ["Otter", "Three cabins, top deck, best for families.", "₹28,000 a night", "sun"],
      ]),
      steps("Route", "Two nights, *drifting*", [
        ["Noon, cast off", "Lunch arrives before the bends do."],
        ["Dusk, moor up", "Engine off. Frogs on."],
        ["Morning, canoe", "Narrow canals where the boat can't go."],
        ["Last day, drift", "Back by eleven. Slightly sunburnt."],
      ], "alt"),
      menu("On board", "Cooked six feet *away*", [
        ["Karimeen in banana leaf", "Pearl spot, shallots, green pepper", "Night one"],
        ["Red rice and sambar", "With whatever the canal shop has", "Lunch"],
        ["Puttu and kadala", "Steamed in bamboo", "Breakfast"],
        ["Toddy-shop prawns", "Spicy. We'll warn you twice", "Night two"],
      ]),
      duo("The water", "We *leave it* as it was", "Solar lights, sealed tanks, no plastic on board. The crew grew up on this lake.", ["No engine between sunset and sunrise", "Waste comes back to shore with us", "Village stops only where we're invited"], "leaf", "", 2),
      end("Choose a boat", "Which *bend* will you sleep on?", "Best between September and March. June is for people who love rain.", "Ask about dates", "ac", [
        ["Boat", ["Kingfisher", "Heron", "Otter"]],
        ["Nights", ["1", "2", "3"]],
      ]),
    ],
  ),

  offramp: build(
    "Offramp",
    { f: ["krona", "outfit"], c: ["#2b1a5a", "#fff3e6", "#ff5d73", "#ffc45c"], hs: 6.8, hm: 9.6, lead: 1, track: -0.06, radius: 40, look: "glass", nav: "pill", fx: "skew" },
    "Campervans and old jeeps for hire",
    hero("diag", {
      k: "Road-trip vans, ready to leave",
      t: "Miss the *turning*",
      p: "Vans with beds, jeeps with stories. Unlimited kilometres, roadside help and a paper map.",
      b: ["Choose wheels", "See trips"],
      art: svg(1000, 900, `
        <defs><linearGradient id="of" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff5d73"/><stop offset="1" stop-color="#ffc45c"/></linearGradient></defs><rect width="1000" height="900" fill="url(#of)"/>
        <g data-a="par"><circle cx="580" cy="400" r="210" fill="#fff3e6"/>${times(5, (i) => `<rect x="340" y="${430 + i * 34}" width="480" height="${7 + i * 3}" fill="#ffab63"/>`)}</g>
        <path d="M0 560l230-130 150 90 220-150 190 140 210-90v480H0z" fill="#7a3a9c"/><path d="M0 630c300-60 700-60 1000 0v270H0z" fill="#2b1a5a"/><path d="M540 640h60l260 260H300z" fill="#453080"/><g data-a="scroll" stroke="#ffc45c" stroke-width="12">${times(8, (i) => `<path d="M572 ${420 + i * 80}v44"/>`)}</g>
        <g data-a="shake"><path d="M390 560c0-110 40-170 120-170h170c80 0 120 60 120 170v180a24 24 0 0 1-24 24H414a24 24 0 0 1-24-24z" fill="#fff3e6"/><path d="M390 610h410v130a24 24 0 0 1-24 24H414a24 24 0 0 1-24-24z" fill="#2fb7a8"/><path d="M430 560c4-84 30-120 84-120h162c54 0 80 36 84 120z" fill="#2b1a5a"/><path d="M460 548l60-96M640 548l60-96" stroke="#fff" stroke-opacity=".35" stroke-width="13"/><path d="M390 610l205 70 205-70" fill="none" stroke="#fff3e6" stroke-width="13"/><circle cx="450" cy="668" r="31" fill="#ffc45c" stroke="#fff3e6" stroke-width="9"/><circle cx="740" cy="668" r="31" fill="#ffc45c" stroke="#fff3e6" stroke-width="9"/><rect x="380" y="730" width="430" height="28" rx="14" fill="#fff3e6"/><rect x="420" y="760" width="76" height="50" rx="12" fill="#120a2b"/><rect x="694" y="760" width="76" height="50" rx="12" fill="#120a2b"/><rect x="440" y="340" width="310" height="46" rx="12" fill="#8a5a36"/><path d="M470 340v-34h120v34M620 340v-50h90v50" fill="#e98a6b" stroke="#120a2b" stroke-width="5"/></g>`),
    }),
    [
      cards("Wheels", "Pick your *trouble*", [
        ["The Loaf", "High-roof camper. Double bed, two burners, one curtain.", "₹5,400 a day", "truck"],
        ["The Biscuit Tin", "Old 4x4, new engine, no radio.", "₹4,200 a day", "car"],
        ["The Family", "Sleeps four. Snacks within reach of every seat.", "₹7,800 a day", "bed"],
      ]),
      pan("Trips", "Wrong turns we *recommend*", [
        ["Coast, 5 days", "Keep the sea on your left until it runs out.", "wave"],
        ["Ghats, 3 days", "Forty bends. Tea at the twentieth.", "peaks"],
        ["Desert, 6 days", "Leave at four. Sleep at noon.", "sun"],
        ["Nowhere, 2 days", "We give you a sealed envelope.", "route"],
      ]),
      table("Included", "The *small print*, large", [
        ["", "In the price", "Extra"],
        ["Kilometres", "Unlimited", "None"],
        ["Insurance", "Damage and breakdown", "₹300 a day for zero excess"],
        ["Kit", "Bedding, stove, chairs, map", "Surfboard, ₹400"],
        ["Drivers", "Two", "₹250 each after that"],
      ], "ac"),
      faq("Questions", "Before you *go*", [
        ["What licence do I need?", "A normal car licence, held for at least two years."],
        ["What if it breaks down?", "Call us at any hour. Help within two hours on every route we list, or a night's hotel is on us."],
        ["Can I bring my dog?", "Yes. There's a hook for the lead and a bowl in the cupboard."],
      ]),
      end("Choose wheels", "Leave on *Friday*", "Pick up before noon and you'll beat the traffic.", "Hold my van", "", [
        ["Wheels", ["The Loaf", "The Biscuit Tin", "The Family"]],
        ["For", ["A weekend", "A week", "Not sure"]],
      ]),
    ],
  ),

  darkfield: build(
    "Darkfield",
    { f: ["michroma", "figtree"], c: ["#05060f", "#dfe6ff", "#9dff7a", "#4d5bd6"], hs: 7.2, hm: 10, lead: 1.02, track: -0.05, radius: 8, look: "glass", nav: "bar", fx: "blur" },
    "Open on moonless nights only",
    hero("orbit", {
      k: "Stargazing camp, 90 minutes from any streetlight",
      t: "Turn off the *lights*",
      p: "Domes with glass roofs, four telescopes and a guide who still gets excited about Saturn.",
      b: ["See dark nights", "What you'll see"],
      art: svg(1600, 900, `
        <defs><radialGradient id="df"><stop stop-color="#27307d"/><stop offset="1" stop-color="#05060f" stop-opacity="0"/></radialGradient></defs><ellipse cx="800" cy="400" rx="900" ry="440" fill="url(#df)"/>
        <g data-a="spin">${times(150, (i) => { const a = i * 2.399, r = 300 + i * 5.2; return `<circle cx="${(800 + Math.cos(a) * r).toFixed(0)}" cy="${(440 + Math.sin(a) * r).toFixed(0)}" r="${(1 + (i % 5) * 0.7).toFixed(1)}" fill="${i % 9 ? "#dfe6ff" : "#9dff7a"}"/>`; })}</g>
        <g fill="none" stroke="#dfe6ff" stroke-opacity=".5" stroke-width="2"><path data-a="draw" d="M150 180l110 60 90-40 130 70"/><path data-a="draw" d="M1240 130l90 90 120-20 40 130"/></g>${[[150, 180], [260, 240], [350, 200], [480, 270], [1240, 130], [1330, 220], [1450, 200], [1490, 330]].map(([x, y]) => `<circle data-a="pulse" cx="${x}" cy="${y}" r="6" fill="#9dff7a"/>`).join("")}
        <path d="M0 800c300-60 560-20 800-40s560-30 800 20v120H0z" fill="#0b0e22"/>${[[180, 1], [1330, 1.2]].map(([x, s]) => `<g transform="translate(${x} 800) scale(${s})"><path d="M0 0a100 92 0 0 1 200 0z" fill="#1a2050"/><path d="M0 0a100 92 0 0 1 200 0M100-92V0M30-60L100 0l70-60M4-20h192" fill="none" stroke="#dfe6ff" stroke-opacity=".55" stroke-width="3"/><path data-a="pulse" d="M70 0a30 40 0 0 1 60 0z" fill="#ffd98a"/></g>`).join("")}`),
    }),
    [
      words("The dark", "On a clear night here you can read a map by the *Milky Way*. Most people go quiet for the first ten minutes."),
      table("Tonight", "What's *up*", [
        ["Time", "Look", "At", "With"],
        ["7:40 PM", "West", "The thin edge of Venus", "Your eyes"],
        ["9:15 PM", "South-east", "Saturn, rings and all", "Telescope 2"],
        ["11:30 PM", "Overhead", "The Andromeda galaxy", "Binoculars"],
        ["3:50 AM", "East", "A few good meteors", "A blanket"],
      ], "", "A sample evening. The real list goes up at sunset."),
      bento("Camp", "Warm, dry, *dark*", "moon", [
        ["Glass-roof domes", "Six of them, heated, with beds that face up."],
        ["Four telescopes", "From easy to enormous."],
        ["Red light only", "Your eyes will thank you."],
        ["Midnight soup", "Served in the dark, carefully."],
        ["Cloud promise", "If it's overcast, come back free."],
      ]),
      plans("Stay", "One night is *enough*", [
        ["Evening", "₹1,800", "per person", ["6 PM to midnight", "Guided viewing", "Soup and tea"]],
        ["Dome", "₹7,500", "per dome, sleeps 2", ["Full night", "Dinner and breakfast", "Private telescope hour"]],
        ["School group", "₹900", "per student", ["Overnight tents", "Science worksheet", "One teacher free per ten"]],
      ]),
      end("Dark nights", "Next new moon is *soon*", "Six domes, about eight nights a month.", "Check the calendar", "ac", [
        ["Come for", ["The evening", "Overnight"]],
        ["People", ["1", "2", "3 to 6", "A group"]],
      ]),
    ],
  ),
};
