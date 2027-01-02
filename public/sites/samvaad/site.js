/* Samvaad. Pick a language once and every page speaks it: phrases, scenes, letters, the level check and the groups. */
const day = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const clock = (h) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
const span = (a, b) => ((a < 12) === (b < 12) ? `${a % 12 || 12} to ${clock(b)}` : `${clock(a)} to ${clock(b)}`);
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = { get: (k) => { try { return localStorage.getItem(`samvaad-${k}`); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(`samvaad-${k}`, v); } catch { /* private window */ } } };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* ---- A name, by sound, in any of the scripts ----
   The Indian scripts share one alphabet order, so a sound has the same place in each Unicode block. */
const block = { dev: 0x900, bn: 0x980, pa: 0xa00, gu: 0xa80, ta: 0xb80, te: 0xc00, kn: 0xc80, ml: 0xd00 };
const C = { chh: 0x1b, kh: 0x16, gh: 0x18, ch: 0x1a, jh: 0x1d, th: 0x25, dh: 0x27, ph: 0x2b, bh: 0x2d, sh: 0x36, S: 0x37, ck: 0x15, k: 0x15, q: 0x15, g: 0x17, j: 0x1c, z: 0x1c, t: 0x24, d: 0x26, n: 0x28, p: 0x2a, f: 0x2b, b: 0x2c, m: 0x2e, y: 0x2f, r: 0x30, l: 0x32, v: 0x35, w: 0x35, s: 0x38, h: 0x39 };
const V = { aa: [0x06, 0x3e], ai: [0x10, 0x48], au: [0x14, 0x4c], ee: [0x08, 0x40], ii: [0x08, 0x40], oo: [0x0a, 0x42], uu: [0x0a, 0x42], a: [0x05, 0], i: [0x07, 0x3f], u: [0x09, 0x41], e: [0x0f, 0x47], o: [0x13, 0x4b] };
const known = { rahul: "raahul", ananya: "ananyaa", john: "jon", sarah: "saaraa", sara: "saaraa", asha: "aashaa", ravi: "ravi", maya: "maayaa", arjun: "arjun", anjali: "anjali", neha: "nehaa", kavya: "kaavyaa", lakshmi: "lakshmii", meera: "meeraa", tara: "taaraa", raj: "raaj", raja: "raajaa", ram: "raam", radha: "raadhaa", mary: "meree", david: "devid", joseph: "josef", thomas: "taamas", michael: "maaikal", james: "jems", sanjana: "sanjanaa", dhiraj: "dheeraj", ananth: "anant", vasanth: "vasant", seetha: "seetaa", geetha: "geetaa", latha: "lataa" };
const sounds = (word) => {
  let s = known[word] || word;
  s = s.replace(/ksh/g, "kS").replace(/itha$/, "itaa").replace(/x/g, "ks").replace(/c(?=[eiy])/g, "s").replace(/c(?!h)/g, "k");
  const out = [];
  for (let i = 0; i < s.length;) {
    const two = s.slice(i, i + 2), three = s.slice(i, i + 3);
    const v = V[two] ? two : V[s[i]] ? s[i] : "";
    if (v) { out.push({ v }); i += v.length; continue; }
    const c = C[three] ? three : C[two] ? two : C[s[i]] ? s[i] : "";
    if (!c) { i++; continue; }
    // An h that only lengthens what came before it is not spoken
    if (c === "h" && out.length && !/[aeiou]/.test(s[i + 1] || "")) { i++; continue; }
    out.push({ c }); i += c.length;
  }
  return out;
};
const spell = (word, script) => {
  const t = sounds(word), base = block[script], south = ["ta", "te", "kn", "ml"].includes(script);
  const ch = (o) => String.fromCodePoint(base + o);
  const cons = (c, i) => {
    let o = C[c];
    // Southern spellings write a plain t as "th"
    if (o === 0x25 && south) o = 0x24;
    if (script === "pa" && o === 0x37) o = 0x36;
    if (script === "ta") { if ([0x16, 0x17, 0x18].includes(o)) o = 0x15; if (o === 0x1b) o = 0x1a; if (o === 0x1d) o = 0x1c; if ([0x25, 0x26, 0x27].includes(o)) o = 0x24; if ([0x2b, 0x2c, 0x2d].includes(o)) o = 0x2a; if (o === 0x36) o = 0x37; if (o === 0x28 && i) o = 0x29; }
    if (script === "bn") { if (o === 0x35) o = 0x2c; if (o === 0x2f && i) return "\u09df"; }
    return ch(o);
  };
  let out = "";
  t.forEach(({ c, v }, i) => {
    const prev = t[i - 1], next = t[i + 1];
    if (v) {
      const ends = !next && v === "a" && t.length > 1;
      const key = ends ? "aa" : v;
      out += prev?.c ? (V[key][1] ? ch(V[key][1]) : "") : ch(V[key][0]);
      return;
    }
    const nc = next?.c && C[next.c];
    if ((c === "n" || c === "m") && nc && ((nc >= 0x15 && nc <= 0x1d) || (nc >= 0x24 && nc <= 0x27) || (nc >= 0x2a && nc <= 0x2d))) {
      if (script === "ta" || script === "ml") out += ch(nc <= 0x18 ? 0x19 : nc <= 0x1d ? 0x1e : nc <= 0x27 ? 0x28 : 0x2e) + ch(0x4d);
      else out += script === "pa" && !["aa", "ee", "ii", "e", "o", "ai", "au"].includes(prev?.v) ? "\u0a70" : ch(0x02);
      return;
    }
    if (script === "ml" && !next && { n: 1, r: 1, l: 1 }[c]) { out += { n: "\u0d7b", r: "\u0d7c", l: "\u0d7d" }[c]; return; }
    out += cons(c, i);
    if (next ? next.c : south) { if (script !== "pa" || ["r", "h"].includes(next?.c)) out += ch(0x4d); }
  });
  return out;
};
const write = (name, script) => name.toLowerCase().split(/\s+/).map((w) => spell(w.replace(/[^a-z]/g, ""), script)).filter(Boolean).join(" ");

export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const on = (el, type, fn) => el?.addEventListener(type, fn, { signal });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { meanings, langs, groups, scenes, letters } = JSON.parse($("[data-words]").textContent);
  const asked = new URLSearchParams(location.search);
  const row = (id) => meanings.findIndex((m) => m[0] === id);
  let L = langs.find((l) => l.id === (asked.get("lang") || store.get("lang"))) || langs[1];
  let name = store.get("name") || "Asha";
  const turned = [];
  const phrase = (id) => id === "me" ? [L.me[0] + (write(name, L.script) || name) + L.me[1], L.me[2] + name + L.me[3], `My name is ${name}`] : [...L.say[row(id)], meanings[row(id)][1]];
  const own = (t, tag = "b") => `<${tag} class="own" lang="${L.id}">${esc(t)}</${tag}>`;

  /* Speaking: the visitor's own device reads the line aloud */
  const speech = window.speechSynthesis;
  const voice = () => speech?.getVoices().find((v) => v.lang.toLowerCase().replace("_", "-").startsWith(`${L.id}-`) || v.lang.toLowerCase() === L.id);
  const note = document.createElement("p");
  note.className = "toast"; note.setAttribute("role", "status"); root.firstElementChild.append(note);
  let noteTimer;
  const tell = (t) => { note.textContent = t; note.classList.add("on"); clearTimeout(noteTimer); noteTimer = setTimeout(() => note.classList.remove("on"), 5200); };
  const speak = (text, slow) => {
    const v = voice();
    if (!v) { tell(`This device has no ${L.name} voice. Read the line in English letters, or open Samvaad on a phone.`); return; }
    speech.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang; u.rate = slow ? 0.55 : 0.9;
    speech.speak(u);
  };
  speech?.getVoices();
  signal.addEventListener("abort", () => { speech?.cancel(); clearTimeout(noteTimer); });

  const setLang = (id) => {
    L = langs.find((l) => l.id === id);
    store.set("lang", id);
    all("[data-pick]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.pick === id));
    all("[data-lname]").forEach((e) => { e.textContent = L.name; });
    all("[data-lown]").forEach((e) => { e.textContent = L.own; e.lang = id; });
    all("[data-live]").forEach((e) => { const [a, b] = phrase(e.dataset.live); e.innerHTML = `${own(a)}<span class="rom">${esc(b)}</span>`; });
    const bye = $("[data-fbye]"); bye.textContent = phrase("bye")[0]; bye.lang = id;
    turned.forEach((f) => f());
  };
  const pop = $("#sv-langs"), popb = $("[data-langs]");
  const openPop = (yes) => { pop.hidden = !yes; popb.setAttribute("aria-expanded", yes); };
  on(popb, "click", () => openPop(pop.hidden));
  const menu = $("[data-menu]"), bar = $(".nv");
  const openMenu = (yes) => { bar.toggleAttribute("data-open", yes); menu.setAttribute("aria-expanded", yes); };
  on(menu, "click", () => openMenu(!bar.hasAttribute("data-open")));
  on(document, "keydown", (e) => { if (e.key !== "Escape") return; if (!pop.hidden) { openPop(false); popb.focus(); } if (bar.hasAttribute("data-open")) { openMenu(false); menu.focus(); } });
  on(document, "click", (e) => { if (!e.target.closest(".pk")) openPop(false); });
  on(root, "click", (e) => { const b = e.target.closest("[data-pick]"); if (b) { setLang(b.dataset.pick); if (pop.contains(b)) { openPop(false); popb.focus(); } } });

  /* Names in nine scripts */
  const names = $("[data-names]");
  if (names) {
    const field = $("[data-name]"), big = page === "write";
    const draw = () => { names.innerHTML = langs.map((l) => { const t = write(name, l.script) || "..."; const inner = `<b class="own" lang="${l.id}">${esc(t)}</b><span>${l.name}</span>`; return `<li data-me="${l.id === L.id}">${big ? `<button type="button" data-copy="${esc(t)}" aria-label="Copy your name in ${l.name}">${inner}</button>` : inner}</li>`; }).join(""); };
    field.value = name;
    on(field, "input", () => { name = field.value.trim(); if (name) store.set("name", name); draw(); });
    on(names, "click", async (e) => {
      const b = e.target.closest("[data-copy]"); if (!b) return;
      try { await navigator.clipboard.writeText(b.dataset.copy); b.dataset.ok = ""; setTimeout(() => delete b.dataset.ok, 1400); $("[data-copied]").textContent = `Copied ${b.dataset.copy}`; } catch { tell("Your browser would not copy it. Select the name and copy it by hand."); }
    });
    turned.push(draw); draw();
  }

  /* Groups, on the home page and the classes page */
  const body = $("[data-groups]"), filter = $("[data-filter]");
  if (body) {
    const dlg = $("[data-dlg]"), form = $("[data-book]"), done = $("[data-done]");
    let held = null;
    const names2 = (g) => `${langs.find((l) => l.id === g[0]).name}, ${g[1].toLowerCase()}`;
    const when = (g) => ({ early: g[3] < 9 && g[2][0] < 5, eve: g[3] >= 18 && g[2][0] < 5, end: g[2][0] >= 5 });
    const draw = () => {
      const f = filter ? Object.fromEntries(new FormData(filter)) : { lang: L.id };
      const list = groups.map((g, i) => [g, i]).filter(([g]) => (!f.lang || g[0] === f.lang) && (!f.level || g[1] === f.level) && (!f.where || g[7] === f.where) && (!f.when || when(g)[f.when]));
      body.innerHTML = list.map(([g, i]) => `<tr><th scope="row"><b class="own" lang="${g[0]}">${langs.find((l) => l.id === g[0]).own}</b><span>${names2(g)}</span></th><td data-l="Days"><span class="dots" aria-hidden="true">${day.map((d, k) => `<i data-on="${g[2].includes(k)}">${d[0]}</i>`).join("")}</span><span class="vh">${g[2].map((d) => day[d]).join(" and ")}</span></td><td data-l="Time">${span(g[3], g[4])}</td><td data-l="Teacher">${g[5]}</td><td data-l="Where">${g[7] === "Room" ? "In the room" : "Online"}</td><td data-l="Places">${g[6]} left</td><td><${filter ? `button type="button" data-hold="${i}"` : `a href="/templates/samvaad/classes/?lang=${g[0]}&level=${g[1]}"`} class="b2 k" aria-label="Reserve ${names2(g)}, ${g[2].map((d) => day[d]).join(" and ")}">Reserve</${filter ? "button" : "a"}></td></tr>`).join("");
      const gn = $("[data-gname]"); if (gn) gn.textContent = L.name;
      if (!filter) return;
      $("[data-count]").textContent = list.length ? `${list.length} ${list.length === 1 ? "group" : "groups"} starting this month` : "";
      $("[data-nogroup]").hidden = !!list.length; $(".tbl").hidden = !list.length;
    };
    if (filter) {
      filter.lang.value = L.id;
      if (["Beginner", "Improver"].includes(asked.get("level"))) filter.level.value = asked.get("level");
      on(filter, "change", (e) => { if (e.target.name === "lang" && e.target.value) setLang(e.target.value); else draw(); });
      on(filter, "submit", (e) => e.preventDefault());
      on($("[data-reset]"), "click", () => { filter.reset(); filter.lang.value = ""; draw(); });
      on(body, "click", (e) => {
        const b = e.target.closest("[data-hold]"); if (!b) return;
        held = groups[b.dataset.hold]; form.hidden = false; done.hidden = true; $("[data-err]").textContent = "";
        $("[data-dt]").textContent = names2(held); $("[data-dd]").textContent = `${held[2].map((d) => day[d]).join(" and ")}, ${span(held[3], held[4])}, with ${held[5]}. Your first class is free.`;
        dlg.showModal();
      });
      on(dlg, "click", (e) => { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });
      on(form, "submit", (e) => {
        e.preventDefault();
        const bad = [...form.elements].find((x) => x.willValidate && !x.checkValidity());
        if (bad) { $("[data-err]").textContent = bad.name === "name" ? "Tell us your name, so we can say hello properly." : "That email does not look finished."; bad.focus(); return; }
        // The next date this group meets
        const d = new Date(); d.setHours(held[3], 0, 0, 0);
        do d.setDate(d.getDate() + 1); while (!held[2].includes((d.getDay() + 6) % 7));
        const z = (x) => `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, "0")}${String(x.getDate()).padStart(2, "0")}T${String(x.getHours()).padStart(2, "0")}0000`;
        const end = new Date(d); end.setHours(held[4]);
        const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Samvaad//Concept//EN", "BEGIN:VEVENT", `UID:${Date.now()}@samvaad.example`, `DTSTAMP:${z(new Date())}`, `DTSTART;TZID=Asia/Kolkata:${z(d)}`, `DTEND;TZID=Asia/Kolkata:${z(end)}`, `SUMMARY:Samvaad: ${names2(held).replace(",", "\\,")}`, `LOCATION:${held[7] === "Room" ? "Indiranagar\\, Bengaluru" : "Online"}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
        const hi = langs.find((l) => l.id === held[0]);
        done.innerHTML = `<button type="button" class="x" data-close aria-label="Close"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><p class="own xl" lang="${hi.id}">${hi.say[0][0]}</p><h2 tabindex="-1">${esc(form.elements.name.value.trim().split(" ")[0])}, your seat would be held</h2><p>${d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}, ${span(held[3], held[4])}. Samvaad is a concept site, so nothing was sent. The calendar file is real.</p><a class="b1" download="samvaad-class.ics" href="data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}">Add to my calendar</a>`;
        form.hidden = true; done.hidden = false; done.querySelector("h2").focus(); form.reset();
      });
      turned.push(() => { filter.lang.value = L.id; });
    }
    turned.push(draw); draw();
  }

  if (page === "home") {
    const line = ["tea", "how", "price", "bus", "eaten", "thanks"]; let k = 0;
    const draw = () => {
      const [a, b, c] = phrase(line[k]);
      const o = $("[data-hown]"), h = $("[data-home]"), g = $("[data-glyph]");
      o.textContent = a; o.lang = L.id; $("[data-hrom]").textContent = b; $("[data-heng]").textContent = c;
      h.textContent = L.home[0]; h.lang = L.id; $("[data-homeline]").innerHTML = `In ${L.name}, home is <em>${L.home[1]}</em>.`;
      g.textContent = String.fromCodePoint(block[L.script] + 0x15); g.lang = L.id;
      if (!still) $("[data-hero]").animate([{ transform: "scale(.97)" }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,.9,.3,1.3)" });
    };
    on($("[data-hplay]"), "click", () => speak(phrase(line[k])[0]));
    on($("[data-hnext]"), "click", () => { k = (k + 1) % line.length; draw(); });
    turned.push(draw);
  }

  if (page === "phrases") {
    let tab = "All", cur = "hello", stars = new Set((store.get("stars") || "tea,price,thanks").split(",").filter(Boolean));
    const list = $("[data-lines]"), find = $("[data-find]"), heard = $("[data-heard]"), take = $("[data-take]"), micb = $("[data-mic]");
    const svg = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l2.400 5 5.600.7-4.100 3.800 1.100 5.500-5-2.800-5 2.800 1.100-5.500L4 9.700 9.600 9z"/></svg>`;
    const show = () => { const [a, b, c] = phrase(cur); const o = $("[data-mown]"); o.textContent = a; o.lang = L.id; $("[data-mrom]").textContent = b; $("[data-meng]").textContent = c; heard.textContent = ""; take.hidden = true; list.querySelectorAll("li").forEach((li) => li.toggleAttribute("data-cur", li.dataset.id === cur)); };
    const draw = () => {
      const q = find.value.trim().toLowerCase();
      const rows = meanings.filter((m) => (tab === "All" || (tab === "Starred" ? stars.has(m[0]) : m[2] === tab)) && (!q || m[1].toLowerCase().includes(q) || phrase(m[0])[1].toLowerCase().includes(q)));
      list.innerHTML = rows.map(([id, en]) => { const [a, b] = phrase(id); return `<li data-id="${id}"><button type="button" class="pl" data-open>${own(a)}<span class="rom">${b}</span><span class="eng">${en}</span></button><button type="button" class="sr" data-star aria-pressed="${stars.has(id)}" aria-label="Star: ${en}">${svg}</button></li>`; }).join("");
      $("[data-none]").hidden = !!rows.length;
      const ids = stars.size ? meanings.filter((m) => stars.has(m[0])) : meanings;
      $("[data-card]").innerHTML = `<h2>Samvaad, ${L.name}</h2>${ids.map(([id, en]) => { const [a, b] = phrase(id); return `<p>${own(a)}<span>${b}</span><i>${en}</i></p>`; }).join("")}`;
      show();
    };
    on(find, "input", draw);
    all("[data-tab]").forEach((b) => on(b, "click", () => { tab = b.dataset.tab; all("[data-tab]").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(); }));
    on(list, "click", (e) => {
      const li = e.target.closest("li"); if (!li) return;
      if (e.target.closest("[data-star]")) { const id = li.dataset.id; if (!stars.delete(id)) stars.add(id); store.set("stars", [...stars].join(",")); draw(); list.querySelector(`[data-id="${id}"] [data-star]`)?.focus(); return; }
      cur = li.dataset.id; show();
      if (voice()) speak(phrase(cur)[0]);
      if (innerWidth < 1024) $(".mirror").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
    });
    on($("[data-mplay]"), "click", () => speak(phrase(cur)[0]));
    on($("[data-mslow]"), "click", () => speak(phrase(cur)[0], true));
    on($("[data-print]"), "click", () => { document.documentElement.dataset.card = ""; print(); delete document.documentElement.dataset.card; });

    /* Saying it back: the browser's own listening where it exists, otherwise a recording to compare by ear */
    const Ear = window.SpeechRecognition || window.webkitSpeechRecognition;
    const label = micb.querySelector("span");
    let busy = null;
    const idle = () => { busy = null; label.textContent = "Say it back"; micb.removeAttribute("data-live"); };
    const letters2 = (t) => t.normalize("NFC").replace(/[^\p{L}\p{M}]/gu, "");
    const near = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); return 1 - d[a.length][b.length] / Math.max(a.length, b.length, 1); };
    const record = async () => {
      try {
        const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
        const r = new MediaRecorder(mic), bits = [];
        const off = setTimeout(() => r.state !== "inactive" && r.stop(), 6000);
        r.ondataavailable = (e) => bits.push(e.data);
        r.onstop = () => { clearTimeout(off); mic.getTracks().forEach((t) => t.stop()); if (take.src) URL.revokeObjectURL(take.src); take.src = URL.createObjectURL(new Blob(bits, { type: r.mimeType })); take.hidden = false; heard.textContent = "Here you are. Play it after the original and compare. It stays on this device."; idle(); };
        busy = { stop: () => r.stop() }; micb.dataset.live = ""; label.textContent = "Stop"; heard.textContent = "Recording. Press stop when you are done."; r.start();
        signal.addEventListener("abort", () => mic.getTracks().forEach((t) => t.stop()));
      } catch { heard.textContent = "We cannot reach a microphone. Allow it in your browser and try again."; idle(); }
    };
    on(micb, "click", () => {
      if (busy) { busy.stop(); return; }
      take.hidden = true;
      if (!Ear) { record(); return; }
      const r = new Ear(); let got = false, failed = false;
      r.lang = `${L.id}-IN`; r.maxAlternatives = 4;
      r.onresult = (e) => {
        got = true;
        const want = letters2(phrase(cur)[0]);
        const best = [...e.results[0]].map((x) => [near(letters2(x.transcript), want), x.transcript]).sort((a, b) => b[0] - a[0])[0];
        const p = Math.round(best[0] * 100);
        heard.innerHTML = `<span>We heard</span> ${own(best[1])} <strong>${p > 84 ? "That is it. Say it to someone today." : p > 55 ? "Close. Listen once more, slowly, then try again." : "Not yet. Break it in two and try the first half."}</strong>`;
      };
      r.onerror = (e) => { failed = true; if (e.error === "not-allowed") { heard.textContent = "We cannot reach a microphone. Allow it in your browser and try again."; idle(); } else if (e.error === "no-speech") { heard.textContent = "We did not hear anything. Move closer and try again."; idle(); } else record(); };
      r.onend = () => { if (!failed) { if (!got) heard.textContent = "We did not catch that. Try once more."; idle(); } };
      busy = { stop: () => r.stop() }; micb.dataset.live = ""; label.textContent = "Listening"; heard.textContent = "Say it now. Your browser does the listening.";
      r.start(); signal.addEventListener("abort", () => r.abort());
    });
    turned.push(draw); draw();
  }

  if (page === "talk") {
    const feed = $("[data-feed]"), opts = $("[data-opts]"), eng = $("[data-eng]");
    let s = 0, b = 0, timer = 0, slips = 0;
    const add = (cls, html) => { const p = document.createElement("div"); p.className = cls; p.innerHTML = html; feed.append(p); feed.scrollTo({ top: feed.scrollHeight, behavior: still ? "auto" : "smooth" }); return p; };
    const bubble = (id) => { const [a, r, e] = phrase(id); return `${own(a)}<span class="rom">${esc(r)}</span><span class="eng">${esc(e)}</span>`; };
    const beat = () => {
      const now = scenes[s].beats[b];
      if (now.act) add("act", now.act);
      if (now.them) { add("them", bubble(now.them)); }
      const other = shuffle(meanings.map((m) => m[0]).filter((id) => id !== now.me && id !== now.them && !(now.me === "me" && id === "name"))).slice(0, 2);
      opts.innerHTML = shuffle([now.me, ...other]).map((id) => `<button type="button" data-say="${id}">${bubble(id)}</button>`).join("");
    };
    const finish = () => {
      add("act fin", `<strong>${scenes[s].end}</strong> ${slips ? `${slips} ${slips === 1 ? "wrong turn" : "wrong turns"} on the way.` : "Not one wrong turn."}`);
      opts.innerHTML = `<button type="button" class="nx" data-again>Same scene again</button><button type="button" class="nx" data-on>${scenes[(s + 1) % scenes.length].title}</button>`;
    };
    const start = (i) => {
      clearTimeout(timer); s = i; b = 0; slips = 0; feed.innerHTML = "";
      all("[data-scene]").forEach((x) => x.setAttribute("aria-pressed", +x.dataset.scene === i));
      all("[data-pic]").forEach((x) => { x.hidden = x.dataset.pic !== scenes[i].id; });
      $("[data-place]").textContent = scenes[i].place; beat();
    };
    on(eng, "change", () => $(".chat").toggleAttribute("data-noeng", !eng.checked));
    all("[data-scene]").forEach((x) => on(x, "click", () => start(+x.dataset.scene)));
    on(opts, "click", (e) => {
      if (e.target.closest("[data-again]")) { start(s); return; }
      if (e.target.closest("[data-on]")) { start((s + 1) % scenes.length); return; }
      const c = e.target.closest("[data-say]"); if (!c || c.disabled) return;
      const id = c.dataset.say;
      if (voice()) speak(phrase(id)[0]);
      if (id !== scenes[s].beats[b].me) { slips++; c.disabled = true; c.dataset.no = ""; add("act no", `That means "${phrase(id)[2]}". Try another.`); return; }
      add("mine", bubble(id)); opts.innerHTML = ""; b++;
      timer = setTimeout(b < scenes[s].beats.length ? beat : finish, still ? 0 : 700);
    });
    signal.addEventListener("abort", () => clearTimeout(timer));
    turned.push(() => start(s)); start(0);
  }

  if (page === "write") {
    const cv = $("[data-slate]"), cx = cv.getContext("2d", { willReadFrequently: true }), N = cv.width, verdict = $("[data-verdict]");
    let k = 2, strokes = [], cur = null, ghost = null;
    const glyph = () => String.fromCodePoint(block[L.script] + letters[k][1]);
    const family = getComputedStyle($(".slate")).fontFamily;
    const mask = () => { const c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d", { willReadFrequently: true }); let size = N * 0.62; g.font = `500 ${size}px ${family}`; const m = g.measureText(glyph()); size *= Math.min(1.15, (N * 0.74) / Math.max(m.actualBoundingBoxLeft + m.actualBoundingBoxRight, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent)); g.font = `500 ${size}px ${family}`; const q = g.measureText(glyph()); g.fillStyle = "#c9d3f2"; g.fillText(glyph(), (N - q.actualBoundingBoxRight + q.actualBoundingBoxLeft) / 2, (N + q.actualBoundingBoxAscent - q.actualBoundingBoxDescent) / 2); return c; };
    const ink = (g, colour, width) => { g.strokeStyle = colour; g.lineWidth = width; g.lineCap = g.lineJoin = "round"; for (const s of strokes) { g.beginPath(); s.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (s.length === 1) g.lineTo(s[0][0] + 0.1, s[0][1]); g.stroke(); } };
    const paint = () => { cx.clearRect(0, 0, N, N); cx.strokeStyle = "rgb(23 70 209 / .16)"; cx.lineWidth = 2; cx.beginPath(); for (const y of [N * 0.16, N * 0.84]) { cx.moveTo(0, y); cx.lineTo(N, y); } cx.stroke(); cx.drawImage(ghost, 0, 0); ink(cx, "#1746d1", 34); };
    const fresh = async () => { all("[data-letter]").forEach((b, i) => { b.setAttribute("aria-pressed", i === k); const t = b.querySelector("b"); t.textContent = String.fromCodePoint(block[L.script] + letters[i][1]); t.lang = L.id; }); strokes = []; verdict.textContent = ""; await document.fonts.load(`500 80px ${family}`, glyph()).catch(() => {}); if (signal.aborted) return; ghost = mask(); paint(); };
    const at = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * N, ((e.clientY - r.top) / r.height) * N]; };
    on(cv, "pointerdown", (e) => { if (!ghost) return; cv.setPointerCapture(e.pointerId); cur = [at(e)]; strokes.push(cur); paint(); });
    on(cv, "pointermove", (e) => { if (cur) { cur.push(at(e)); paint(); } });
    for (const t of ["pointerup", "pointercancel"]) on(cv, t, () => { cur = null; });
    on($("[data-clear]"), "click", () => { strokes = []; verdict.textContent = ""; paint(); });
    on($("[data-check]"), "click", () => {
      if (!strokes.length) { verdict.textContent = "Draw the letter first, then we will look."; return; }
      const c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d", { willReadFrequently: true }); ink(g, "#000", 50);
      const a = ghost.getContext("2d").getImageData(0, 0, N, N).data, d = g.getImageData(0, 0, N, N).data; let want = 0, hit = 0, out = 0, drawn = 0;
      for (let i = 3; i < a.length; i += 16) { const w = a[i] > 90, h = d[i] > 90; want += w; drawn += h; hit += w && h; out += h && !w; }
      const cover = hit / want, stray = Math.max(0, out / drawn - 0.3), p = Math.max(0, Math.round((cover - stray * 0.9) * 100));
      verdict.innerHTML = `<b>${p}</b> out of 100. ${p > 82 ? "A teacher would nod at that." : cover < 0.6 ? "Part of the letter is still bare." : stray > 0.15 ? "You wandered off the shape. Go slower on the curves." : "Nearly. One more, a little steadier."}`;
    });
    all("[data-letter]").forEach((b) => on(b, "click", () => { k = +b.dataset.letter; fresh(); }));
    turned.push(fresh); fresh();
  }

  if (page === "level") {
    const box = $("[data-quiz]"); let set = [], n = 0, right = 0, miss = [], locked = false, timer = 0;
    const make = () => {
      const ids = shuffle(meanings.map((m) => m[0])).slice(0, 6), other = (id) => shuffle(meanings.map((m) => m[0]).filter((x) => x !== id && phrase(x)[0] !== phrase(id)[0])).slice(0, 3);
      const lets = shuffle(letters.map((_, i) => i)).slice(0, 2);
      // Easy first: with English letters, then the script alone, then single letters
      return [...ids.slice(0, 2).map((id) => ({ id, kind: "mean", help: true })), ...ids.slice(2, 4).map((id) => ({ id, kind: "say", help: true })), ...lets.map((i) => ({ i, kind: "letter" })), { id: ids[4], kind: "mean" }, { id: ids[5], kind: "say" }].map((q) => {
        if (q.kind === "letter") { const o = shuffle([q.i, ...shuffle(letters.map((_, i) => i).filter((i) => i !== q.i)).slice(0, 3)]); return { ...q, ask: "Which sound is this letter?", show: own(String.fromCodePoint(block[L.script] + letters[q.i][1]), "p"), opts: o.map((i) => [i === q.i, letters[i][0]]), why: `That letter is "${letters[q.i][0]}"` }; }
        const o = shuffle([q.id, ...other(q.id)]), [a, r, e] = phrase(q.id);
        return q.kind === "mean" ? { ...q, ask: "What does this mean?", show: own(a, "p") + (q.help ? `<p class="rom">${r}</p>` : ""), opts: o.map((id) => [id === q.id, phrase(id)[2]]), why: `It means "${e}"` } : { ...q, ask: "How do you say this?", show: `<p class="enl">${e}</p>`, opts: o.map((id) => [id === q.id, own(phrase(id)[0]) + (q.help ? `<span class="rom">${phrase(id)[1]}</span>` : "")]), why: `You say ${r}` };
      });
    };
    const draw = (focus) => {
      locked = false; $("[data-prog]").style.width = `${(n / set.length) * 100}%`;
      if (n === set.length) {
        const lv = right >= 6 ? "Improver" : "Beginner", fit = groups.filter((g) => g[0] === L.id && g[1] === lv)[0];
        $("[data-qn]").textContent = `${right} of ${set.length} right`;
        box.innerHTML = `<div class="res"><h2 tabindex="-1">${right >= 6 ? "You belong with the improvers" : right >= 3 ? "Start as a beginner, near the front" : "Start at the start, with good company"}</h2><p class="lead">${right >= 6 ? `You read ${L.name} and know the everyday lines. Time to hold a longer conversation.` : right >= 3 ? "You know some of it already. The first two weeks will feel easy, and then they will not." : "Most people arrive knowing nothing. Hour one is ordering tea."}</p><p>${fit[2].map((d) => day[d]).join(" and ")}, ${span(fit[3], fit[4])}, with ${fit[5]}. ${fit[6]} places left.</p><div class="acts"><a class="b1" href="/templates/samvaad/classes/?lang=${L.id}&level=${lv}">See ${lv.toLowerCase()} groups</a><button type="button" class="b2" data-redo>Try eight more</button></div></div>${miss.length ? `<div class="miss"><h3>Worth another look</h3>${miss.map((m) => `<p>${m}</p>`).join("")}</div>` : ""}`;
      } else {
        const q = set[n]; $("[data-qn]").textContent = `Question ${n + 1} of ${set.length}`;
        box.innerHTML = `<div class="qs"><h2 tabindex="-1">${q.ask}</h2>${q.show}</div><div class="as">${q.opts.map(([, t], i) => `<button type="button" data-a="${i}">${t}</button>`).join("")}<p class="why" role="status"></p></div>`;
      }
      if (focus) box.querySelector("h2").focus({ preventScroll: true });
    };
    const start = () => { clearTimeout(timer); set = make(); n = right = 0; miss = []; draw(); };
    on(box, "click", (e) => {
      if (e.target.closest("[data-redo]")) { start(); return; }
      const b = e.target.closest("[data-a]"); if (!b || locked) return;
      locked = true; const q = set[n], ok = q.opts[b.dataset.a][0];
      box.querySelectorAll("[data-a]").forEach((x, i) => { if (q.opts[i][0]) x.dataset.ok = ""; else if (x === b) x.dataset.no = ""; x.disabled = true; });
      box.querySelector(".why").textContent = ok ? "Right." : `${q.why}.`;
      if (ok) right++; else miss.push(q.kind === "letter" ? `${own(String.fromCodePoint(block[L.script] + letters[q.i][1]))}<span class="rom">${letters[q.i][0]}</span>` : `${own(phrase(q.id)[0])}<span class="rom">${phrase(q.id)[1]}</span><span>${phrase(q.id)[2]}</span>`);
      timer = setTimeout(() => { n++; draw(true); }, ok ? 800 : 2200);
    });
    signal.addEventListener("abort", () => clearTimeout(timer));
    turned.push(start); start();
  }
  setLang(L.id);
}

export function motion({ root, page, gsap }) {
  const all = (s) => [...root.querySelectorAll(s)];
  if (page !== "home") return;
  gsap.fromTo(all("[data-in]"), { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, stagger: 0.09, ease: "power3.out", clearProps: "all" });
  gsap.from(root.querySelector(".hp img"), { scale: 1.08, duration: 1.8, ease: "power3.out", clearProps: "all" });
  gsap.fromTo(root.querySelector(".say"), { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, delay: 0.55, ease: "back.out(1.6)", transformOrigin: "0% 100%", clearProps: "all" });
  // The table fills up, one seat at a time, as you reach it
  gsap.from(all(".seat"), { scale: 0, opacity: 0, transformOrigin: "50% 50%", duration: 0.6, stagger: 0.11, ease: "back.out(1.8)", scrollTrigger: { trigger: ".desk", start: "top 70%" } });
  gsap.from(all(".weeks .bub"), { scale: 0, duration: 0.6, stagger: 0.18, ease: "back.out(1.7)", transformOrigin: "12% 100%", clearProps: "all", scrollTrigger: { trigger: ".weeks", start: "top 60%" } });
}
