/*
 * The time, the date and sums. Everything is worked out on the visitor's own device; `clip` lists the short recordings in
 * voice/p that say the answer, in order.
 */
const DAYS = "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" "), MONTHS = "January February March April May June July August September October November December".split(" ");
const PLACES = [["india", "India", "Asia/Kolkata", /\b(india|ist|delhi|mumbai|bengaluru|bangalore|chennai|kolkata|hyderabad|pune|goa)\b/], ["london", "London", "Europe/London", /\b(london|uk|england|britain)\b/], ["newyork", "New York", "America/New_York", /\b(new york|nyc|usa|america)\b/], ["dubai", "Dubai", "Asia/Dubai", /\b(dubai|uae|abu dhabi)\b/], ["singapore", "Singapore", "Asia/Singapore", /\bsingapore\b/], ["tokyo", "Tokyo", "Asia/Tokyo", /\b(tokyo|japan)\b/], ["sydney", "Sydney", "Australia/Sydney", /\bsydney\b/], ["paris", "Paris", "Europe/Paris", /\b(paris|france)\b/], ["toronto", "Toronto", "America/Toronto", /\btoronto\b/], ["sf", "San Francisco", "America/Los_Angeles", /\b(san francisco|california|los angeles)\b/]];
const EVENTS = [["newyear", "New Year's Day", 0, 1, /new year/], ["republic", "Republic Day", 0, 26, /republic day/], ["independence", "Independence Day", 7, 15, /independence day/], ["christmas", "Christmas", 11, 25, /christmas|xmas/]];
const nth = (n) => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`, leap = (y) => new Date(y, 1, 29).getMonth() === 1, show = (n) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
const gap = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);

/** The recordings that say a whole number up to 9,99,999. */
const spoken = (n) => {
  const out = [], lakh = Math.floor(n / 1e5), th = Math.floor(n / 1000) % 100, h = Math.floor(n / 100) % 10, r = n % 100;
  if (lakh) out.push(`lk${lakh}`); if (th) out.push(`th${th}`); if (h) out.push(r ? `hm${h}` : `hf${h}`); if (r || !out.length) out.push(`n${r}`); return out;
};
const year = (y) => (y >= 2024 && y <= 2045 ? [`y${y}`] : null);

const time = (q, now) => {
  const place = PLACES.find((p) => p[3].test(q)), named = /\btime\b.*\bin ([a-z ]+)/.exec(q)?.[1], other = !place && named && !/^(the |my |your |this )?(city|area|here|morning|evening|moment|hours?|minutes?|words)/.test(named);
  const [h, m] = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", ...(place ? { timeZone: place[2] } : {}) }).format(now).split(":").map(Number);
  const part = h >= 4 && h < 12 ? ["am", "in the morning"] : h >= 12 && h < 17 ? ["pm", "in the afternoon"] : h >= 17 && h < 21 ? ["eve", "in the evening"] : ["night", "at night"], h12 = ((h + 11) % 12) + 1;
  const said = `${m ? `${h12}:${String(m).padStart(2, "0")}` : `${h12} o'clock`} ${part[1]}`;
  return { clip: [...(place ? [`in-${place[0]}`] : other ? ["in-other"] : []), `h${h12}`, `m${m}`, part[0]], text: place ? `In ${place[1]}, it's ${said}.` : other ? `I don't keep a clock for that place. Where you are, it's ${said}.` : `It's ${said}.` };
};
const dated = (d, id, lead) => ({ clip: [`${id}${d.getDay()}`, `o${d.getDate()}`, `mo${d.getMonth()}`, ...(year(d.getFullYear()) ?? [])], text: `${lead} ${DAYS[d.getDay()]}, the ${nth(d.getDate())} of ${MONTHS[d.getMonth()]}, ${d.getFullYear()}.` });

const date = (q, now) => {
  const y = now.getFullYear(), mo = now.getMonth(), shift = (n) => new Date(y, mo, now.getDate() + n), next = /\bnext\b|coming/.test(q), last = /\b(last|previous|before this)\b/.test(q);
  const ev = EVENTS.find((e) => e[4].test(q));
  if (ev && /how (many|long|far)|when|days|until|till/.test(q)) { let d = new Date(y, ev[2], ev[3]); if (gap(now, d) < 0) d = new Date(y + 1, ev[2], ev[3]); const n = gap(now, d); return { clip: [`ev-${ev[0]}`, ...(n ? (n === 1 ? ["awayone"] : [...spoken(n), "away"]) : ["todayis"])], text: `${ev[1]} is ${n ? `${n === 1 ? "one day" : `${n} days`} away` : "today"}${n ? "." : "!"}` }; }
  if (/days?.*(left|remain)/.test(q) && /year/.test(q)) { const n = gap(now, new Date(y, 11, 31)); return n < 2 ? (n ? { clip: ["leftday"], text: "There is one day left this year." } : { clip: ["leftone"], text: "This is the last day of the year." }) : { clip: ["left", ...spoken(n), "leftend"], text: `There are ${n} days left this year.` }; }
  const ly = /\bleap\b/.test(q) && /(\d{4})/.exec(q); if (/\bleap\b/.test(q)) { const t = ly ? +ly[1] : next ? y + 1 : y; return { clip: [...(year(t) ?? []), leap(t) ? "leap" : "noleap"], text: `${t} ${leap(t) ? "is" : "is not"} a leap year.` }; }
  // "What day is 15 August?"
  const mi = MONTHS.findIndex((m) => new RegExp(`\\b${m.slice(0, 3)}(${m.slice(3)})?\\b`, "i").test(q)), dn = /\b([12]?\d|3[01])(st|nd|rd|th)?\b(?!\d)/.exec(q);
  if (mi >= 0 && dn && /\b(day|date|when|weekday)\b/.test(q)) { const ty = +(/\b(19|20)\d\d\b/.exec(q)?.[0] ?? y), d = new Date(ty, mi, +dn[1]); if (d.getMonth() === mi && +dn[1]) return { clip: [`o${dn[1]}`, `mo${mi}`, ...(year(ty) ?? []), `isa${d.getDay()}`], text: `The ${nth(+dn[1])} of ${MONTHS[mi]}, ${ty}, is a ${DAYS[d.getDay()]}.` }; }
  if (/day after tomorrow/.test(q)) return dated(shift(2), "after", "The day after tomorrow is"); if (/\btomorrow'?s?\b/.test(q)) return dated(shift(1), "tom", "Tomorrow is"); if (/\byesterday'?s?\b/.test(q)) return dated(shift(-1), "yes", "Yesterday was");
  if (/\bmonth\b/.test(q) && !/\bdate\b/.test(q)) { if (next || last) { const m = (mo + (next ? 1 : 11)) % 12; return { clip: [next ? "nextm" : "lastm", `mz${m}`], text: `${next ? "Next month is" : "Last month was"} ${MONTHS[m]}.` }; } return { clip: ["its", `mo${mo}`, ...(year(y) ?? [])], text: `It's ${MONTHS[mo]}, ${y}.` }; }
  if (/\byear\b/.test(q) && !/\bdate\b/.test(q)) { const t = y + (next ? 1 : last ? -1 : 0); return { clip: [next ? "nexty" : last ? "lasty" : "its", ...(year(t) ?? [])], text: `${next ? "Next year is" : last ? "Last year was" : "It's"} ${t}.` }; }
  return dated(now, "today", "Today is");
};

/* ---------- Sums ---------- */
const WORD = Object.fromEntries("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ").map((w, i) => [w, i])), TEN = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
/** Number words to digits: "two hundred and five" is 205. */
const digits = (q) => {
  let t = ` ${q} `.replace(/(\d),(?=\d)/g, "$1").replace(/[₹?=]|\brs\.?(?= ?\d)|\brupees?\b/g, " ").replace(/\b(a|half a) dozen\b/g, (_, a) => (a === "a" ? " 12 " : " 6 ")).replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[ -](one|two|three|four|five|six|seven|eight|nine))?\b/g, (_, a, b) => TEN[a] + (b ? WORD[b] : 0)).replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)\b/g, (w) => WORD[w]);
  return t.replace(/(\d+) hundred(?: and)?(?: (\d+))?/g, (_, a, b) => a * 100 + +(b ?? 0)).replace(/(\d+) thousand(?: and)?(?: (\d+))?/g, (_, a, b) => a * 1000 + +(b ?? 0)).replace(/(\d+(?:\.\d+)?) lakhs?(?: and)?(?: (\d+))?/g, (_, a, b) => a * 1e5 + +(b ?? 0)).replace(/(\d+) point (\d+)/g, "$1.$2");
};
const N = "(\\d+(?:\\.\\d+)?)", SAID = [[`\\b(?:subtract|take away|take|deduct|minus|remove) ${N} (?:\\w+ )?from ${N}`, "$2 - $1"], [`\\bsubtract ${N} (?:and|by|,) ?${N}`, "$1 - $2"], [`\\badd(?:ing)? ${N} (?:to|with|and|,) ?${N}`, "$1 + $2"], [`\\b(?:sum|total|addition) of ${N} (?:and|,) ?${N}`, "$1 + $2"], [`\\b(?:difference (?:between|of)|subtraction of) ${N} (?:and|,) ?${N}`, "$1 ~ $2"], [`\\b(?:multiply|multiplying|product of|multiplication of) ${N} (?:and|by|with|,) ?${N}`, "$1 * $2"], [`\\b(?:divide|dividing|division of) ${N} (?:by|and) ${N}`, "$1 / $2"], [`\\b(?:double|twice) (?:of )?${N}`, "2 * $1"], [`\\b(?:triple|thrice) (?:of )?${N}`, "3 * $1"], [`\\bhalf of ${N}`, "$1 / 2"], [`\\bquarter of ${N}`, "$1 / 4"], [`${N} more than ${N}`, "$2 + $1"], [`${N} less than ${N}`, "$2 - $1"], [`${N} (?:subtracted|deducted|taken) (?:away )?from ${N}`, "$2 - $1"]].map(([a, b]) => [new RegExp(a, "g"), b]);
/** A small story: "Ravi has 10 mangoes and gives away 4. How many are left?" Returns the working, such as "10 - 4". */
const story = (t) => {
  const n = [...t.matchAll(/\d+(?:\.\d+)?/g)]; if (n.length < 2 || n.length > 6 || !/\bhow (many|much)\b|\b(total|altogether|left|remain\w*|in all)\b/.test(t) || /\b(days?|hours?|minutes?|weeks?|refund|return|deliver\w*|parcel|order|old|age|watts?)\b/.test(t)) return null;
  const LESS = /\b(gives?|gave|given|los[et]s?|eats?|ate|eaten|spends?|spent|sells?|sold|uses?|used|takes?|took|fl(y|ies|ew)|br(eaks?|oke|oken)|remove[sd]?|drop(s|ped)?|die[sd]?|pay|pays|paid|donate[sd]?|throws?|threw|leaves?|went|go away|burst|stolen|fewer|less)\b/, MORE = /\b(buys?|bought|gets?|got|adds?|added|finds?|found|receive[sd]?|joins?|joined|more|picks?|picked|earn(s|ed)?|wins?|won|collect(s|ed)?|another|comes?|came|put|plus|saves?|saved)\b/, SHARE = /\b(shared?|divided?|split|equally|among|between|distributed?)\b/, TIMES = /\b(each|every|per|times)\b/;
  const v = n.map((x) => x[0]); if (/\bcosts?\b|\bpriced?\b/.test(t) && !LESS.test(t.replace(/\bpay\b/, ""))) { if (v.length === 3 && +v[0] === 1) return `${v[1]} * ${v[2]}`; if (v.length === 3 && +v[2] === 1) return `${v[1]} / ${v[0]}`; if (v.length === 2) return `${v[0]} * ${v[1]}`; }
  if (n.length === 2) { if (SHARE.test(t)) return `${n[0][0]} / ${n[1][0]}`; if (/how (many|much) (more|less|fewer)/.test(t) && !/gives?|gave|ate|spent|sold|lost|bought/.test(t)) return `${n[0][0]} ~ ${n[1][0]}`; if (TIMES.test(t) && !LESS.test(t)) return `${n[0][0]} * ${n[1][0]}`; }
  let out = n[0][0]; const total = /\b(total|altogether|in all|how many|how much)\b/.test(t);
  for (let i = 1; i < n.length; i++) {
    const before = t.slice(n[i - 1].index + n[i - 1][0].length, n[i].index), after = t.slice(n[i].index + n[i][0].length, n[i + 1]?.index ?? t.length).replace(/how (many|much).*/, ""), of = (x) => (LESS.test(x) ? "-" : MORE.test(x) ? "+" : ""), op = of(before) || of(after) || (/\b(and|with)\b|,/.test(before) && total ? "+" : ""); if (!op) return null; out += ` ${op} ${n[i][0]}`;
  }
  return out;
};
const pretty = (x) => x.replace(/\*/g, "×").replace(/\//g, "÷").replace(/-/g, "−").replace(/\s+/g, " ").trim();
const sum = (q) => {
  const plain = digits(q); let t = plain; for (const [a, b] of SAID) t = t.replace(a, b); t = t.replace(/(\d+(?:\.\d+)?) ~ (\d+(?:\.\d+)?)/g, (_, a, b) => `${Math.max(a, b)} - ${Math.min(a, b)}`);
  const direct = work(t); if (direct) return direct;
  const s = story(plain); if (!s) return null; const w = s.replace(/(\S+) ~ (\S+)/, (_, a, b) => `${Math.max(a, b)} - ${Math.min(a, b)}`), r = work(w); return r && { ...r, note: `${pretty(w)} = ${r.text.replace(/^That makes |\.$/g, "")}` };
};
const work = (q) => {
  let t = ` ${q} `.replace(/square root of (\d+(?:\.\d+)?)/g, "r $1").replace(/(?:%|\bper ?cent(?:age)?) of/g, " p ").replace(/\bsquared\b/g, "^ 2").replace(/\bcubed\b/g, "^ 3").replace(/\bto the power of\b|\*\*/g, "^").replace(/\bplus\b|\band\b(?= \d)|\badded to\b/g, "+").replace(/\bminus\b|\bsubtract\b|[−–]/g, "-").replace(/\b(times|into|multiplied by|multiply by)\b|[x×](?=\s*\d)/g, "*").replace(/\b(divided by|over)\b|÷/g, "/").replace(/\b(what|whats|what's|is|are|calculate|find|value|result|total|when|you|get|do|i|if|will|be|now|and then|then|how|much|does|make|equals?|the|sum|of|please|solve|tell|me|can|you|hey|neel|add|work|out|answer|to)\b/g, " ").replace(/\.(?!\d)|,/g, " ");
  const k = t.match(/\d+(?:\.\d+)?|[-+*/^()pr]|\S/g) ?? []; if (k.length < 2 || k.length > 40 || !k.some((x) => /[-+*/^pr]/.test(x)) || k.some((x) => !/^(\d+(\.\d+)?|[-+*/^()pr])$/.test(x))) return null;
  // Date-like and phone-like strings are not sums
  if (/^\s*\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\s*$/.test(t) || /^\s*[+]?\d{5,}[- ]?\d*\s*$/.test(t)) return null;
  let i = 0; const atom = () => { const x = k[i++]; if (x === "-") return -power(); if (x === "r") return Math.sqrt(atom()); if (x === "(") { const v = plus(); if (k[i++] !== ")") throw 0; return v; } if (!/^\d/.test(x ?? "")) throw 0; return +x; }, power = () => { const a = atom(); return k[i] === "^" ? (i++, a ** power()) : a; }, by = () => { let a = power(); while (/^[*/p]$/.test(k[i] ?? "")) { const o = k[i++], b = power(); a = o === "*" ? a * b : o === "/" ? a / b : (a * b) / 100; } return a; }, plus = () => { let a = by(); while (/^[-+]$/.test(k[i] ?? "")) a = k[i++] === "+" ? a + by() : a - by(); return a; };
  let v; try { v = plus(); if (i !== k.length) return null; } catch { return null; }
  if (Number.isNaN(v) || !Number.isFinite(v)) return k.includes("/") && !k.includes("^") && !k.includes("r") ? { clip: ["zero"], text: "Nothing can be divided by zero, so I will leave that one alone.", zero: true } : null;
  const r = Math.round(v * 100) / 100, n = Math.abs(r), whole = Math.floor(n), dec = Math.round((n - whole) * 100), text = `That makes ${show(r)}.`;
  if (n >= 1e6) return { clip: ["big"], text: `That is a big one. I have put the answer on the screen: ${show(r)}.` };
  const digits = dec ? String(dec).padStart(2, "0").replace(/0$/, "") : "";
  return { clip: ["makes", ...(r < 0 ? ["minus"] : []), ...spoken(whole), ...(digits ? ["point", ...[...digits].map((d) => `dg${d}`)] : [])], text };
};

/** Answers a question about the time, the date or a sum, or returns null. */
export function clock(q, now = new Date()) {
  const wrap = (r, note) => r && { id: "clock", mood: "talk", note, ...r, clip: r.clip.map((c) => `p/${c}`) }, shop = /\b(deliver\w*|parcel|order\w*|refund\w*|return\w*|open\w*|clos\w*|shop|ship\w*|arriv\w*|sale|visit|lamp|guarantee\w*|warranty)\b/.test(q);
  const s = sum(q); if (s) return wrap(s, "Worked out on your device"); if (shop) return null;
  if (/\btime\b.*\b(is it|now|in|please|there|here)\b|\b(what'?s|whats|what is|tell|current|exact|right)\b.*\btime\b|^(the )?time$|\bwhat time\b|\btime (kya|batao)\b|kitne baje|\bo'?clock\b/.test(q) && !/time ?zone|first time|time (do|does|will|should|can)\b|how (long|much) time|in time/.test(q)) return wrap(time(q, now), "From the clock on your device");
  const ev = EVENTS.some((e) => e[4].test(q)) && /how (many|long|far)|when is|days|until|till/.test(q);
  if (ev || /\bleap year\b/.test(q) || (/\b(date|day|month|year)\b/.test(q) && /\b(what|whats|what's|which|tell|current|today'?s?|this|next|last|tomorrow'?s?|yesterday'?s?|now|left|remain\w*)\b/.test(q) && (!/\b(in|per) (a|one|each|every)\b|how (old|are)|have a|every day|birthday|longest|shortest|world|teacher|children|gandhi|women|father|mother|earth day/.test(q) && (/yesterday|today|tomorrow|\blast\b/.test(q) || !/\b(did|was|were|born|end(ed)?|start(ed)?|began|invented|discovered|founded|happen(ed)?|land(ed)?|won|win|built)\b/.test(q)))) || /^(the )?(date|day|month|year|today|tomorrow|yesterday)( today| now)?$|what is today|what'?s today|what (is|was) (tomorrow|yesterday)|aaj/.test(q)) return wrap(date(q, now), "From the calendar on your device");
  return null;
}
