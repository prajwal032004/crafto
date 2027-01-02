/*
 * Static Bloom: a guide to flowers and a place to tie a bunch. Everything runs in the visitor's browser.
 * The bunch is kept on this device only, and no order is ever sent.
 */
const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
const file = (f) => `/sites/static-bloom/${f}`, link = (p) => `/templates/static-bloom/${p}/`;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const MONTHS = "January February March April May June July August September October November December".split(" ");
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`, rupees = (n) => `₹${n.toLocaleString("en-IN")}`;
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const nice = (d) => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
const KEY = "static-bloom-bunch", MAX = 30;
const pictures = new Map(), picture = (src) => { if (!pictures.has(src)) pictures.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { pictures.delete(src); no(new Error(src)); }; i.src = src; })); return pictures.get(src); };

/* ---------- Drawing a bunch ---------- */
const chance = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** How large each flower is beside a rose. */
const SIZE = { sunflower: 1.3, hydrangea: 1.4, lily: 1.3, peony: 1.2, dahlia: 1.15, strelitzia: 1.45, lavender: 1.35, tuberose: 1.35, lotus: 1.15, jasmine: 0.75, marigold: 0.9, carnation: 0.9, daffodil: 1, iris: 1.2 }, SPIKES = new Set(["lavender", "tuberose", "strelitzia", "iris"]);
const shade = (hex, by) => { const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * by))); return `rgb(${f(n >> 16)} ${f((n >> 8) & 255)} ${f(n & 255)})`; };
async function draw(canvas, stems, paper, seed, grow = 1) {
  const S = 1200, rnd = chance(seed), kinds = [...new Set(stems)], [leaf, ...pics] = await Promise.all([picture(file("cut/leaf.webp")), ...kinds.map((k) => picture(file(`cut/${k}.webp`)))]), pic = Object.fromEntries(kinds.map((k, i) => [k, pics[i]]));
  const c = canvas.getContext("2d"), n = stems.length, dome = 120 + Math.sqrt(n) * 52, cx = 600, cy = 500, base = Math.min(330, 430 - n * 5);
  c.setTransform(canvas.width / S, 0, 0, canvas.height / S, 0, 0); c.clearRect(0, 0, S, S);
  // Deal the kinds out evenly, so that equal flowers do not sit side by side
  const left = Object.fromEntries(kinds.map((k) => [k, stems.filter((x) => x === k).length])), want = { ...left }, order = []; while (order.length < n) { const k = kinds.filter((x) => left[x]).sort((a, b) => left[b] / want[b] - left[a] / want[a] || (rnd() - 0.5))[0]; order.push(k); left[k]--; }
  order.sort((a, b) => SPIKES.has(a) - SPIKES.has(b) || 0);
  const at = order.map((k, i) => { const r = Math.sqrt((i + 0.35) / n) * dome * (n < 4 ? 0.8 : 1), a = i * 2.39996 + seed; let x = cx + Math.cos(a) * r * 1.05, y = cy + Math.sin(a) * r * (Math.sin(a) > 0 ? 0.5 : 0.8); if (SPIKES.has(k)) { const t = (rnd() - 0.5) * 1.5; x = cx + t * dome * 1.15; y = cy - dome * 0.72 - 60 + Math.abs(t) * 90; } return { k, x, y, r, s: base * (SIZE[k] ?? 1) * (0.92 + rnd() * 0.16), turn: SPIKES.has(k) ? (x - cx) / 620 : (rnd() - 0.5) * 0.9 }; });
  const wide = Math.max(230, dome + 70), tie = { x: 600, y: 930 };
  // Stems below the tie
  c.lineCap = "round"; const show = Math.min(n + 3, 16); for (let i = 0; i < show; i++) { const t = (i - (show - 1) / 2) / show; c.strokeStyle = ["#4f7f45", "#3d6b3b", "#6a9456"][i % 3]; c.lineWidth = 11; c.beginPath(); c.moveTo(tie.x + t * 70, tie.y - 20); c.lineTo(tie.x + t * 330, tie.y + 190 + (i % 3) * 14); c.stroke(); }
  // The sheet behind
  c.fillStyle = shade(paper, 0.86); c.beginPath(); c.moveTo(tie.x - 40, tie.y); c.lineTo(cx - wide - 70, cy - 30); c.quadraticCurveTo(cx - wide * 0.5, cy - dome - 50, cx - 30, cy - dome * 0.7 - 60); c.quadraticCurveTo(cx + wide * 0.6, cy - dome - 90, cx + wide + 80, cy - 60); c.lineTo(tie.x + 40, tie.y); c.fill();
  // Leaves, then flowers from the outside in
  for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + (i / 8) * 0.96), s = base * 1.25; c.save(); c.translate(cx + Math.cos(a) * dome * 1.02, cy + Math.sin(a) * dome * 0.72); c.rotate(a + Math.PI * 0.72 + (rnd() - 0.5) * 0.4); c.drawImage(leaf, -s / 2, -s / 2, s, s); c.restore(); }
  // Nothing may hang out below the edge of the sheet
  c.save(); c.beginPath(); c.moveTo(tie.x, tie.y); c.lineTo(cx - wide - 74, cy - 26); c.lineTo(-200, cy - 26); c.lineTo(-200, -200); c.lineTo(S + 200, -200); c.lineTo(S + 200, cy - 56); c.lineTo(cx + wide + 84, cy - 56); c.closePath(); c.clip();
  for (const f of at.sort((a, b) => SPIKES.has(b.k) - SPIKES.has(a.k) || b.r - a.r)) { const s = f.s * grow; c.save(); c.translate(f.x, f.y); c.rotate(f.turn); c.shadowColor = "rgb(12 30 20 / .42)"; c.shadowBlur = 26 * canvas.width / S; c.shadowOffsetY = 9 * canvas.width / S; c.drawImage(pic[f.k], -s / 2, -s / 2, s, s); c.restore(); } c.restore();
  // The sheet in front, folded over itself, and the ribbon
  const lip = cy + dome * 0.5; c.shadowColor = "rgb(12 30 20 / .3)"; c.shadowBlur = 24 * canvas.width / S; c.fillStyle = paper; c.beginPath(); c.moveTo(cx - wide - 70, cy - 30); c.quadraticCurveTo(cx - wide * 0.55, lip + 10, cx + 60, lip + 90); c.lineTo(tie.x + 46, tie.y); c.lineTo(tie.x - 46, tie.y); c.closePath(); c.fill();
  c.fillStyle = shade(paper, 0.94); c.beginPath(); c.moveTo(cx + wide + 80, cy - 60); c.quadraticCurveTo(cx + wide * 0.5, lip, cx - 90, lip + 120); c.lineTo(tie.x - 30, tie.y); c.lineTo(tie.x + 46, tie.y); c.closePath(); c.fill(); c.shadowColor = "transparent";
  c.fillStyle = shade(paper, 0.72); c.beginPath(); c.moveTo(tie.x - 46, tie.y); c.lineTo(tie.x + 46, tie.y); c.lineTo(tie.x + 120, tie.y + 96); c.lineTo(tie.x + 34, tie.y + 74); c.lineTo(tie.x - 40, tie.y + 104); c.lineTo(tie.x - 112, tie.y + 78); c.closePath(); c.fill();
  c.strokeStyle = "#c42a6b"; c.lineWidth = 26; c.beginPath(); c.moveTo(tie.x - 52, tie.y); c.quadraticCurveTo(tie.x, tie.y + 16, tie.x + 52, tie.y); c.stroke(); c.lineWidth = 13; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(tie.x, tie.y + 8); c.bezierCurveTo(tie.x + d * 90, tie.y - 76, tie.x + d * 150, tie.y + 20, tie.x, tie.y + 10); c.stroke(); c.beginPath(); c.moveTo(tie.x, tie.y + 10); c.quadraticCurveTo(tie.x + d * 30, tie.y + 70, tie.x + d * 66, tie.y + 128); c.stroke(); }
}

export function controls({ root, page, signal }) {
  const on = (el, ev, fn, o) => el?.addEventListener(ev, fn, { signal, ...o }), F = JSON.parse($("[data-flowers]", root).textContent), by = Object.fromEntries(F.map((f) => [f.id, f])), sb = $(".sb", root), today = new Date();

  const menu = $("[data-menu]", root), nav = $("#sb-nav", root), fold = (open) => { menu.setAttribute("aria-expanded", open); nav.classList.toggle("open", open); document.documentElement.style.overflow = open ? "hidden" : ""; };
  on(menu, "click", () => fold(menu.getAttribute("aria-expanded") !== "true")); on(nav, "click", (e) => e.target.closest("a") && fold(false)); on(document, "keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { fold(false); menu.focus(); } }); signal.addEventListener("abort", () => (document.documentElement.style.overflow = ""));

  let note = 0; const toast = (html) => { $(".toast", root)?.remove(); const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.innerHTML = html; sb.append(t); clearTimeout(note); note = setTimeout(() => t.remove(), 5000); };
  const save = (name, blob) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  const press = (group, b) => $$("button", group).forEach((x) => x.setAttribute("aria-pressed", x === b));

  // The bunch follows the visitor from page to page
  let bag = {}; try { const o = JSON.parse(localStorage.getItem(KEY) ?? "{}"); for (const [k, v] of Object.entries(o)) if (by[k]?.price && Number.isInteger(v) && v > 0) bag[k] = Math.min(v, MAX); } catch { /* start empty */ }
  const count = () => Object.values(bag).reduce((a, b) => a + b, 0), badge = $("[data-bag]", root), keep = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch { /* private window */ } const n = count(); badge.hidden = !n; badge.textContent = n; badge.setAttribute("aria-label", plural(n, "stem")); };
  const add = (id) => { if (count() >= MAX) { toast(`<span>${MAX} stems is as many as we can tie in one bunch.</span>`); return false; } bag[id] = (bag[id] ?? 0) + 1; keep(); return true; };
  keep(); on($("[data-add]", root), "click", (e) => { const id = e.currentTarget.dataset.add; if (add(id)) toast(`<span>${plural(bag[id], "stem")} of ${by[id].name.toLowerCase()} in your bunch</span><a href="${link("bunch")}">See it</a>`); });

  /* ---------- The rose ---------- */
  const hero = $("[data-hero]", root);
  if (hero) {
    const N = 56, box = $("[data-rose]", hero), c = $("canvas", box), g = c.getContext("2d"), range = $("[data-open]", hero), say = $("[data-stage]", hero), have = []; let at = 1, was = "";
    const stages = [[0, "Bud", "Green sepals still hold the petals in place."], [0.14, "First petals", "The outer petals fill with water and bend back."], [0.36, "Half open", "The best moment to cut it for a vase."], [0.62, "Open", "Scent is at its strongest. The middle begins to show."], [0.88, "Full flower", "The centre shows. Bees can reach the pollen now."]];
    const paint = () => { const want = Math.round(at * (N - 1)); let best = -1; for (let d = 0; d < N && best < 0; d++) best = have[want - d] ? want - d : have[want + d] ? want + d : -1; if (best < 0) return; g.clearRect(0, 0, 980, 790); g.drawImage(have[best], 0, 0); box.classList.add("live"); };
    const set = (v, quiet) => { at = Math.max(0, Math.min(1, v)); range.value = at * 100; paint(); const s = stages.findLast((x) => at >= x[0]); if (s[1] !== was) { was = s[1]; say.setAttribute("aria-live", quiet ? "off" : "polite"); say.innerHTML = `<b>${s[1]}</b> ${s[2]}`; range.setAttribute("aria-valuetext", s[1]); } };
    const order = [...Array(N).keys()].sort((a, b) => (a % 11 && 1) - (b % 11 && 1) || (a % 3 && 1) - (b % 3 && 1) || a - b), load = async () => { const next = order.shift(); if (next === undefined || signal.aborted) return; try { have[next] = await picture(file(`rose/r${String(next).padStart(2, "0")}.webp`)); } catch { /* a neighbour stands in */ } paint(); await load(); };
    const ready = Promise.all([load(), load(), load(), load(), load(), load()]);
    hero.__rose = { set, ready, hands: false }; const mine = () => (hero.__rose.hands = true);
    on(range, "input", () => { mine(); set(range.value / 100); }); let from = null; on(box, "pointerdown", (e) => { mine(); from = [e.clientX, at]; box.setPointerCapture(e.pointerId); }); on(box, "pointermove", (e) => { if (from) set(from[1] + (e.clientX - from[0]) / (box.clientWidth * 0.7)); }); for (const ev of ["pointerup", "pointercancel"]) on(box, ev, () => (from = null));
  }

  /* ---------- Home: this month, the quiz and the sample bunch ---------- */
  const now = $("[data-now]", root);
  if (now) { let m = today.getMonth(); const row = $("[data-row]", now), show = () => { let n = 0; $$("li", row).forEach((li) => { const v = li.dataset.months.split(" ").includes(String(m + 1)); li.hidden = !v; n += v; }); row.scrollLeft = 0; $("[data-mn]", now).textContent = MONTHS[m]; $("[data-count]", now).textContent = `${n} of our 24 flowers are out in India this month.`; }; $$("[data-step]", now).forEach((b) => on(b, "click", () => { m = (m + +b.dataset.step + 12) % 12; show(); })); show(); }
  const quiz = $("[data-quiz]", root);
  if (quiz) {
    const Q = JSON.parse($("[data-lies]", quiz).textContent), tf = $$("[data-say]", quiz), an = $("[data-an]", quiz), sc = $("[data-sc]", quiz), next = $("[data-next]", quiz); let i = 0, good = 0, over = false;
    const ask = () => { $$("[data-pic]", quiz).forEach((p) => (p.hidden = +p.dataset.pic !== i)); $("[data-claim]", quiz).textContent = Q[i].claim; an.hidden = true; tf.forEach((b) => { b.disabled = false; b.className = ""; }); sc.textContent = `Question ${i + 1} of ${Q.length}`; };
    tf.forEach((b) => on(b, "click", () => { const q = Q[i], ok = (b.dataset.say === "1") === q.right; good += ok; tf.forEach((x) => { x.disabled = true; if ((x.dataset.say === "1") === q.right) x.className = "yes"; else if (x === b) x.className = "no"; }); $("[data-mark]", quiz).textContent = ok ? "Yes." : "Not quite."; $("[data-why]", quiz).textContent = q.why; const more = $("[data-more]", quiz); more.href = link(q.id); more.firstChild.textContent = `Read about the ${q.name.toLowerCase()}`; over = i === Q.length - 1; next.textContent = over ? "Play again" : "Next one"; sc.textContent = over ? `You got ${good} of ${Q.length}` : `${good} right so far`; an.hidden = false; next.focus({ preventScroll: true }); }));
    on(next, "click", () => { if (over) { i = 0; good = 0; over = false; } else i++; ask(); tf[0].focus({ preventScroll: true }); });
  }
  const demo = $("[data-demo]", root); if (demo) new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); if (!signal.aborted) draw(demo, ["peony", "peony", "rose", "rose", "rose", "orchid", "orchid", "carnation", "carnation", "lavender", "lavender", "gerbera", "gerbera", "chrysanthemum"], "#1d4a35", 7).catch(() => {}); }, { rootMargin: "500px" }).observe(demo);

  /* ---------- Guide ---------- */
  const guide = $("[data-guide]", root);
  if (guide) {
    const form = $("[data-filters]", guide), find = $("[data-find]", guide), tiles = $$("[data-grid] .tile", guide), cn = $("[data-cn]", guide), clear = $("[data-clear]", guide);
    const show = () => { const v = new FormData(form), q = find.value.trim().toLowerCase(); let n = 0; for (const t of tiles) { const d = t.dataset, ok = (!q || q.split(/\s+/).every((w) => d.k.includes(w))) && (!v.get("colour") || d.c.split(" ").includes(v.get("colour"))) && (!v.get("month") || d.m.split(" ").includes(v.get("month"))) && (!v.get("scent") || +d.s >= 2) && (!v.get("pets") || d.p === "0") && (!v.get("long") || +d.v > 7) && (!v.get("easy") || d.w === "plains"); t.hidden = !ok; n += ok; } const any = q || [...v.values()].some(Boolean); cn.textContent = n === 24 ? "Showing all 24" : `${plural(n, "flower")} ${n === 1 ? "fits" : "fit"}`; clear.hidden = !any; $("[data-none]", guide).hidden = n > 0; $("[data-grid]", guide).hidden = !n; };
    on(form, "change", show); on(find, "input", show); on(form, "reset", () => { find.value = ""; setTimeout(show); }); on(form, "submit", (e) => e.preventDefault()); show();
  }
  $$(".yr [data-m]", root).forEach((li) => li.classList.toggle("here", +li.dataset.m === today.getMonth() + 1));

  /* ---------- Inside a flower ---------- */
  const parts = $("[data-parts]", root);
  if (parts) {
    // Where each part sits in the photograph, as a share of its width and height, and how close to look
    const SPOT = { stigma: [0.64, 0.48, 2], anther: [0.49, 0.52, 2], column: [0.345, 0.6, 1.9], petal: [0.56, 0.16, 1.35], eye: [0.235, 0.66, 1.9] }, view = $("[data-view]", parts), img = $("img", view), pins = $$("[data-pin]", parts), W = 1600, H = 1200; let cur = "stigma", close = false;
    const lay = () => { const w = view.clientWidth, h = view.clientHeight, k = Math.max(w / W, h / H), ox = (w - W * k) / 2, oy = (h - H * k) / 2, [fx, fy, z] = SPOT[cur], zoom = close ? z : 1, px = ox + fx * W * k, py = oy + fy * H * k; let tx = (w / 2 - px) * (close ? 1 : 0), ty = (h / 2 - py) * (close ? 1 : 0); tx = Math.max(-(w * (zoom - 1)) / 2 / zoom, Math.min((w * (zoom - 1)) / 2 / zoom, tx)); ty = Math.max(-(h * (zoom - 1)) / 2 / zoom, Math.min((h * (zoom - 1)) / 2 / zoom, ty)); img.style.transform = `scale(${zoom}) translate(${tx}px, ${ty}px)`; for (const p of pins) { const [x, y] = SPOT[p.dataset.pin]; p.style.left = `${w / 2 + (ox + x * W * k - w / 2 + tx) * zoom}px`; p.style.top = `${h / 2 + (oy + y * H * k - h / 2 + ty) * zoom}px`; p.classList.toggle("on", p.dataset.pin === cur); } };
    const pick = (id) => { cur = id; close = true; $$("[data-part]", parts).forEach((b) => { const o = b.dataset.part === id; b.setAttribute("aria-expanded", o); b.nextElementSibling.hidden = !o; }); lay(); };
    $$("[data-part]", parts).forEach((b) => on(b, "click", () => pick(b.dataset.part))); pins.forEach((p) => on(p, "click", () => pick(p.dataset.pin))); const ro = new ResizeObserver(lay); ro.observe(view); signal.addEventListener("abort", () => ro.disconnect()); lay();
  }
  const guests = $("[data-guests]", root); $$("[data-g]", guests ?? root).forEach((b) => on(b, "click", () => { press(b.parentNode, b); $$("[data-gp]", guests).forEach((p) => (p.hidden = p.dataset.gp !== b.dataset.g)); }));

  /* ---------- Season ---------- */
  const season = $("[data-season]", root);
  if (season) {
    const rows = $$("tbody tr", season), body = $("tbody", season), sn = $("[data-sn]", season); let m = today.getMonth() + 1, where = "";
    const show = () => { let n = 0; rows.forEach((r) => { const here = !where || r.dataset.wh === where, out = !m || r.dataset.ms.split(" ").includes(String(m)); r.hidden = !here; r.classList.toggle("dim", here && !out); n += here && out; }); [...rows].sort((a, b) => a.classList.contains("dim") - b.classList.contains("dim") || rows.indexOf(a) - rows.indexOf(b)).forEach((r) => body.append(r)); $$("[data-month]", season).forEach((b) => b.setAttribute("aria-pressed", +b.dataset.month === m)); const place = { plains: " on the plains", hills: " in the hills", indoors: " under cover" }[where] ?? ""; sn.textContent = m ? `${plural(n, "flower")}${place} in ${MONTHS[m - 1]}. Press the month again to see the whole year.` : `${plural(n, "flower")}${place} across the year. Press a month to see what is out.`; };
    $$("[data-month]", season).forEach((b) => on(b, "click", () => { m = m === +b.dataset.month ? 0 : +b.dataset.month; show(); })); $$("[data-w]", season).forEach((b) => on(b, "click", () => { where = b.dataset.w; press(b.parentNode, b); show(); })); show();
  }

  /* ---------- Care ---------- */
  const care = $("[data-care]", root);
  if (care) {
    const form = $("[data-vase]", care), pick = form.elements.flower, day = form.elements.day, img = $("[data-vg] img", care), list = $("[data-steps]", care); day.value = iso(today); day.max = iso(today); day.min = iso(addDays(today, -30)); let plan = [];
    const show = () => { const f = by[pick.value], start = day.value ? new Date(`${day.value}T00:00`) : today, gone = Math.round((new Date(today.getFullYear(), today.getMonth(), today.getDate()) - start) / 864e5), left = f.vase - gone; img.src = file(`cut/${f.id}.webp`); $("[data-left]", care).textContent = left > 1 ? `About ${left} days left` : left === 1 ? "About a day left" : "Past its usual life";
      plan = [[0, f.tip], ...(f.vase > 2 ? [[2, "Change the water, wash the vase and trim 1 cm off each stem."]] : []), ...(f.vase > 5 ? [[4, "Change the water again. Take out any flower that has finished."]] : []), ...(f.vase > 8 ? [[Math.round(f.vase * 0.7), "Recut the stems and move to a smaller vase."]] : []), [f.vase, f.vase < 3 ? "Float the petals in a bowl of water for the evening." : "Usually finished by now. Hang the best ones upside down to dry, and compost the rest."]];
      $("[data-bar]", care).innerHTML = Array.from({ length: f.vase }, (_, i) => `<i class="${i < gone ? "past" : i === gone ? "today" : ""}"></i>`).join(""); list.innerHTML = plan.map(([n, t]) => `<li class="${n < gone ? "past" : ""}"><b>${n === gone ? "Today" : nice(addDays(start, n))}</b><span>${t}</span></li>`).join(""); };
    on(form, "change", show); on(form, "submit", (e) => e.preventDefault()); show();
    on($("[data-ics]", care), "click", () => { const f = by[pick.value], start = new Date(`${day.value || iso(today)}T00:00`), flat = (d) => iso(d).replaceAll("-", ""), body = plan.map(([n, t], i) => `BEGIN:VEVENT\r\nUID:${f.id}-${flat(start)}-${i}@static-bloom.example\r\nDTSTAMP:${flat(today)}T000000Z\r\nDTSTART;VALUE=DATE:${flat(addDays(start, n))}\r\nSUMMARY:${f.name}: ${t.replace(/([,;])/g, "\\$1")}\r\nEND:VEVENT`).join("\r\n"); save(`${f.id}-care.ics`, new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Static Bloom//EN\r\n${body}\r\nEND:VCALENDAR\r\n`], { type: "text/calendar" })); toast("<span>Saved. Open the file to add the dates.</span>"); });
  }
  const pets = $("[data-pets]", root);
  if (pets) { const show = (pet) => { const lv = (f) => (f.pets === 3 ? (pet === "cat" ? 2 : 1) : f.pets); $$("[data-lv]", pets).forEach((d) => { $("ul", d).innerHTML = F.filter((f) => lv(f) === +d.dataset.lv).map((f) => `<li><a href="${link(f.id)}"><img class="cut" src="${file(`cut/${f.id}.webp`)}" alt="" width="900" height="900" loading="lazy">${f.name}${f.pets === 3 && pet === "cat" ? ", deadly" : ""}</a></li>`).join(""); }); }; $$("[data-pet]", pets).forEach((b) => on(b, "click", () => { press(b.parentNode, b); show(b.dataset.pet); })); show("cat"); }

  /* ---------- Make a bunch ---------- */
  const bench = $("[data-bunch]", root);
  if (bench) {
    const canvas = $("[data-vase]", bench), empty = $("[data-empty]", bench), dlg = $("[data-dlg]", bench), form = $("[data-form]", bench), done = $("[data-done]", bench), paper = () => $("input[name=paper]:checked", bench).value, m = today.getMonth() + 1; let seed = 3, job = 0;
    const stems = () => Object.entries(bag).flatMap(([k, n]) => Array(n).fill(k)), cost = () => stems().reduce((t, k) => t + by[k].price, 0) + (count() ? 120 : 0);
    const warn = () => { const has = (k) => bag[k], kinds = Object.keys(bag), out = []; if (has("lily")) out.push(["bad", "Lilies can kill a cat. Leave them out if there is one at home."]); if (has("daffodil") && kinds.length > 1) out.push(["", "Daffodil sap harms the other stems. We will soak them alone for a day first."]); const late = kinds.filter((k) => !by[k].months.includes(m)).map((k) => by[k].name.toLowerCase()); if (late.length) out.push(["", `Out of season now: ${late.join(", ")}. We would bring ${late.length > 1 ? "them" : "it"} in from further away.`]); const v = kinds.map((k) => by[k]).sort((a, b) => a.vase - b.vase); if (v.length > 1 && v.at(-1).vase - v[0].vase > 7) out.push(["", `${v[0].name} will fade first, after about ${plural(v[0].vase, "day")}. Lift it out and the rest will carry on.`]); return out; };
    const show = async () => { const n = count(), me = ++job; empty.hidden = n > 0; $("[data-sum]", bench).textContent = n ? plural(n, "stem") : "No stems yet"; $("[data-lines]", bench).innerHTML = Object.entries(bag).map(([k, v]) => `<li><span>${v} × ${by[k].name}</span><span>${rupees(v * by[k].price)}</span></li>`).join(""); $("[data-warn]", bench).innerHTML = warn().slice(0, 3).map(([c, t]) => `<p class="${c}">${t}</p>`).join(""); $("[data-total]", bench).textContent = rupees(cost()); $("[data-order]", bench).disabled = !n; $$("[data-id]", bench).forEach((d) => { const v = bag[d.dataset.id] ?? 0; $(".q", d).hidden = !v; $("output", d).textContent = v; }); canvas.setAttribute("aria-label", n ? `Your bunch: ${Object.entries(bag).map(([k, v]) => `${v} ${by[k].name}`).join(", ")}` : "An empty table"); if (!n) { canvas.getContext("2d").clearRect(0, 0, 1200, 1200); return; } const off = document.createElement("canvas"); off.width = off.height = 1200; try { await draw(off, stems(), paper(), seed); } catch { return; } if (me !== job || signal.aborted) return; const c = canvas.getContext("2d"); c.clearRect(0, 0, 1200, 1200); c.drawImage(off, 0, 0); };
    on($("[data-stems]", bench), "click", (e) => { const b = e.target.closest("button"), id = b?.closest("[data-id]")?.dataset.id; if (!id) return; if ("plus" in b.dataset) { if (!add(id)) return; } else { if (!--bag[id]) delete bag[id]; keep(); } show(); });
    const SETS = { garden: { rose: 4, peony: 2, carnation: 3, lavender: 3, gerbera: 2 }, wedding: { tuberose: 4, jasmine: 5, chrysanthemum: 6 }, diwali: { marigold: 7, chrysanthemum: 4, gerbera: 3, lotus: 2 } };
    $$("[data-start]", bench).forEach((b) => on(b, "click", () => { bag = { ...SETS[b.dataset.start] }; keep(); show(); })); $$("input[name=paper]", bench).forEach((i) => on(i, "change", show)); on($("[data-again]", bench), "click", () => { seed += 1; show(); });
    on($("[data-pic]", bench), "click", () => { if (!count()) return toast("<span>Add a stem first.</span>"); const o = document.createElement("canvas"); o.width = o.height = 1200; const c = o.getContext("2d"); c.fillStyle = "#f4f6ef"; c.fillRect(0, 0, 1200, 1200); c.drawImage(canvas, 0, 0); o.toBlob((b) => { save("my-bunch.png", b); toast("<span>Picture saved</span>"); }, "image/png"); });
    on($("[data-order]", bench), "click", () => { form.hidden = false; done.hidden = true; form.elements.day.min = iso(addDays(today, 1)); form.elements.day.value ||= iso(addDays(today, 1)); dlg.showModal(); }); $$("[data-shut]", bench).forEach((b) => on(b, "click", () => dlg.close()));
    on(form, "submit", (e) => { e.preventDefault(); const er = $("[data-er]", form), bad = [...form.elements].filter((i) => i.willValidate && (!i.checkValidity() || (i.required && !i.value.trim()))); [...form.elements].forEach((i) => i.removeAttribute("aria-invalid")); if (bad.length) { bad.forEach((i) => i.setAttribute("aria-invalid", "true")); er.textContent = { name: "Please add your name.", area: "Which area should we bring it to?", day: "Please pick a day from tomorrow onwards." }[bad[0].name]; bad[0].focus(); return; } er.textContent = ""; const v = new FormData(form); $("[data-dt]", done).textContent = `${plural(count(), "stem")} for ${v.get("name").trim()}, to ${v.get("area").trim()} on ${nice(new Date(`${v.get("day")}T00:00`))}, ${rupees(cost())}. This is a demonstration, so nothing has been sent.`; form.hidden = true; done.hidden = false; $("button", done).focus(); });
    show();
  }
}

export function motion({ root, page, gsap, signal }) {
  const ins = $$("[data-in]", root); if (ins.length) gsap.fromTo(ins, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.09, ease: "power3.out", clearProps: "transform,opacity" });
  // The rose opens once by itself. After that, or as soon as somebody touches it, it belongs to the visitor.
  const rose = $("[data-hero]", root)?.__rose; if (rose) { const k = { v: 0 }; rose.set(0, true); const t = gsap.to(k, { v: 1, duration: 4.2, ease: "power1.inOut", paused: true, onUpdate: () => (rose.hands ? t.kill() : rose.set(k.v, true)) }); Promise.race([rose.ready, new Promise((r) => setTimeout(r, 5000))]).then(() => { if (!signal.aborted && !rose.hands) t.play(); }); }
  const fl = $("[data-float] img", root); if (fl) { gsap.fromTo(fl, { scale: 0.82, rotate: -14, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 1.1, ease: "power3.out" }); const x = gsap.quickTo(fl, "x", { duration: 0.9, ease: "power2" }), y = gsap.quickTo(fl, "y", { duration: 0.9, ease: "power2" }); $(".fh", root).addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { x((e.clientX / innerWidth - 0.5) * -26); y((e.clientY / innerHeight - 0.5) * -18); } }, { signal }); }
}
