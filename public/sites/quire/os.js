/* Quire OS, the software on the Quire's screen. A lock screen, a desktop with a dock, a clock that is right,
   a notebook that remembers, and a browser with tabs that opens real pages from this website. */

export const W = 1480, H = 930;
const NOTES = "quire-notes", PREFS = "quire-os";
const SITES = [
  ["karvane", "Karvane", "Supercars", "/templates-preview/3d/karvane.webp"],
  ["long-sunday", "Long Sunday", "Furniture", "/templates-preview/3d/long-sunday.webp"],
  ["saffron-table", "Saffron Table", "Restaurant"],
  ["popsmith", "Popsmith", "Ice pops"],
  ["tillo", "Tillo", "Banking app"],
  ["kickfold", "Kickfold", "Sneakers"],
  ["hotel-parasol", "Hotel Parasol", "Seaside hotel"],
  ["darkfield", "Darkfield", "Stargazing"],
];
const shot = ([slug, , , big]) => big || `/templates-preview/card/${slug}.webp`;
const PAPERS = { dune: "Dune", ink: "Night ink", paper: "Paper" };

/** The wallpapers are painted, not downloaded, so the 3D screen and the real one always match. */
export function wallpaper(kind = "dune", w = W, h = H) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d");
  const P = {
    dune: { sky: ["#f8dcb6", "#f1b184", "#d9826a"], sun: "#fff3d6", hills: ["#c9725d", "#a4524f", "#7a3d48", "#4c2a3d"] },
    ink: { sky: ["#1d2a44", "#243559", "#3e4f78"], sun: "#f3e3c2", hills: ["#2b3a5c", "#212d4a", "#18213a", "#10172a"] },
    paper: { sky: ["#f3f0ea", "#ece6dc", "#e3dacb"], sun: "#e2572b", hills: ["#d9cfbf", "#c9bca8", "#b3a48e", "#97876f"] },
  }[kind];
  const g = x.createLinearGradient(0, 0, 0, h); P.sky.forEach((s, i) => g.addColorStop(i / (P.sky.length - 1), s)); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const sx = w * 0.66, sy = h * 0.5, r = h * 0.11, glow = x.createRadialGradient(sx, sy, r * 0.6, sx, sy, r * 4.5); glow.addColorStop(0, P.sun + "88"); glow.addColorStop(1, P.sun + "00"); x.fillStyle = glow; x.fillRect(0, 0, w, h);
  x.fillStyle = P.sun; x.beginPath(); x.arc(sx, sy, r, 0, Math.PI * 2); x.fill();
  P.hills.forEach((col, i) => {
    const base = h * (0.56 + i * 0.12), amp = h * (0.08 - i * 0.012); x.fillStyle = col; x.beginPath(); x.moveTo(0, h);
    for (let k = 0; k <= 24; k++) { const t = k / 24, y = base - Math.sin(t * Math.PI * (1.2 + i * 0.35) + i * 1.7) * amp - Math.sin(t * 9 + i) * amp * 0.12; x.lineTo(t * w, y); }
    x.lineTo(w, h); x.closePath(); x.fill();
  });
  return c;
}

const icon = {
  leaf: `<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#2f5d50"/><path d="M14 33c0-12 8-19 21-20-1 13-8 21-20 21" fill="#bfe3b4"/><path d="M14 34l12-12" stroke="#2f5d50" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  margin: `<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#f4efe3"/><path d="M15 10v28" stroke="#e2572b" stroke-width="2"/><path d="M19 17h16M19 23h16M19 29h11" stroke="#5f5a52" stroke-width="2" stroke-linecap="round"/></svg>`,
  dial: `<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#1c1d20"/><circle cx="24" cy="24" r="13" fill="none" stroke="#f4efe3" stroke-width="2"/><path d="M24 24V15M24 24l6 4" stroke="#f4efe3" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="24" r="2" fill="#e2572b"/></svg>`,
  sum: `<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#e2572b"/><rect x="12" y="10" width="24" height="9" rx="2" fill="#fbe3d6"/><g fill="#fff">${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${12 + c * 9}" y="${23 + r * 6}" width="6" height="4" rx="1.2"/>`).join("")).join("")}</g></svg>`,
  prints: `<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#f4efe3"/><rect x="10" y="12" width="20" height="16" rx="2" fill="#87937f" transform="rotate(-8 20 20)"/><rect x="17" y="18" width="21" height="17" rx="2" fill="#fff" stroke="#d9d3c9"/><path d="M19 33l6-7 4 4 3-3 5 6z" fill="#e2572b"/><circle cx="33" cy="22" r="2" fill="#f2b33d"/></svg>`,
  sideb: `<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#263040"/><circle cx="24" cy="24" r="14" fill="#11151d"/><circle cx="24" cy="24" r="10" fill="none" stroke="#2c3546"/><circle cx="24" cy="24" r="5" fill="#e2572b"/><circle cx="24" cy="24" r="1.2" fill="#11151d"/></svg>`,
  set: `<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#c9cbce"/><path d="M14 17h20M14 24h20M14 31h20" stroke="#3a3c40" stroke-width="2" stroke-linecap="round"/><circle cx="19" cy="17" r="3.4" fill="#f4efe3" stroke="#3a3c40" stroke-width="2"/><circle cx="29" cy="24" r="3.4" fill="#f4efe3" stroke="#3a3c40" stroke-width="2"/><circle cx="22" cy="31" r="3.4" fill="#f4efe3" stroke="#3a3c40" stroke-width="2"/></svg>`,
};
const svg = (d, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = { back: svg('<path d="M15 5l-7 7 7 7"/>'), fwd: svg('<path d="M9 5l7 7-7 7"/>'), again: svg('<path d="M19 12a7 7 0 1 1-2.1-5"/><path d="M19 4v4h-4"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>', 16), x: svg('<path d="M6 6l12 12M18 6L6 18"/>', 14), min: svg('<path d="M6 12h12"/>', 14), lock: svg('<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/>', 13) };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/**
 * Builds the OS inside `el`. Calls `onkey(code)` for every key pressed in it (iframes included),
 * and `onset(name, value)` when a setting that the hardware cares about changes.
 */
export function os(el, { signal, onkey, onset } = {}) {
  const on = (t, ty, f, o = {}) => t.addEventListener(ty, f, { signal, ...o });
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } };
  const prefs = { paper: "dune", bright: 1, keys: 0.5, ...read(PREFS, {}) };
  el.className = "qo"; el.style.width = `${W}px`; el.style.height = `${H}px`;
  el.innerHTML = `
<div class="qo-paper"></div>
<div class="qo-notch" aria-hidden="true"><i></i></div>
<header class="qo-bar"><b class="qo-mark" aria-hidden="true">q</b><span class="qo-app" data-front>Leaf</span><span>File</span><span>Edit</span><span>View</span><span>Window</span><span class="qo-r"><span>${svg('<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r=".8"/>', 15)}</span><span class="qo-batt"><i></i>87%</span><time data-day></time><time data-time></time></span></header>
<div class="qo-desk" data-desk>
  <section class="qo-win qo-leaf" data-app="leaf" style="left:10px;top:8px;width:${W - 20}px;height:${H - 132}px">
    <div class="qo-tabs" data-drag><div class="qo-tablist" role="tablist" aria-label="Tabs" data-tabs></div><button type="button" class="qo-new" data-newtab aria-label="New tab">${I.plus}</button><span class="qo-ctl"><button type="button" data-min aria-label="Minimise">${I.min}</button><button type="button" data-close aria-label="Close">${I.x}</button></span></div>
    <form class="qo-tool" data-go><button type="button" data-back aria-label="Back">${I.back}</button><button type="button" data-fwd aria-label="Forward">${I.fwd}</button><button type="button" data-again aria-label="Reload">${I.again}</button><label class="qo-url">${I.lock}<span class="sr">Address</span><input name="u" autocomplete="off" spellcheck="false" data-url></label></form>
    <div class="qo-load" data-load></div>
    <div class="qo-view" data-view></div>
  </section>
  <section class="qo-win qo-notes" data-app="margin" style="left:150px;top:70px;width:560px;height:520px" hidden>
    <div class="qo-title" data-drag><b>Margin</b><span class="qo-ctl"><button type="button" data-min aria-label="Minimise">${I.min}</button><button type="button" data-close aria-label="Close">${I.x}</button></span></div>
    <textarea data-notes aria-label="Notes" spellcheck="false"></textarea><p class="qo-foot" data-count></p>
  </section>
  <section class="qo-win qo-dial" data-app="dial" style="left:900px;top:90px;width:420px;height:470px" hidden>
    <div class="qo-title" data-drag><b>Dial</b><span class="qo-ctl"><button type="button" data-min aria-label="Minimise">${I.min}</button><button type="button" data-close aria-label="Close">${I.x}</button></span></div>
    <div class="qo-face"><svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="96" fill="#f6f1e6"/>${Array.from({ length: 60 }, (_, i) => `<line y1="-90" y2="${i % 5 ? -86 : -78}" stroke="#1d1d1f" stroke-width="${i % 5 ? 1 : 2.4}" transform="rotate(${i * 6})"/>`).join("")}<line data-h y1="10" y2="-48" stroke="#1d1d1f" stroke-width="5" stroke-linecap="round"/><line data-m y1="12" y2="-74" stroke="#1d1d1f" stroke-width="3.2" stroke-linecap="round"/><line data-s y1="18" y2="-82" stroke="#e2572b" stroke-width="1.4"/><circle r="3.5" fill="#e2572b"/></svg><p data-zone></p></div>
  </section>
  <section class="qo-win qo-sum" data-app="sum" style="left:980px;top:60px;width:300px;height:430px" hidden tabindex="-1">
    <div class="qo-title" data-drag><b>Sum</b><span class="qo-ctl"><button type="button" data-min aria-label="Minimise">${I.min}</button><button type="button" data-close aria-label="Close">${I.x}</button></span></div>
    <output class="qo-lcd" data-lcd>0</output><div class="qo-keys">${["C", "±", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ".", "="].map((k) => `<button type="button" data-k="${k}"${k === "0" ? ' class="w"' : /[÷×−+=]/.test(k) ? ' class="o"' : /[C±%]/.test(k) ? ' class="f"' : ""}>${k}</button>`).join("")}</div>
  </section>
  <section class="qo-win qo-prints" data-app="prints" style="left:120px;top:50px;width:820px;height:600px" hidden>
    <div class="qo-title" data-drag><b>Prints</b><span class="qo-ctl"><button type="button" data-min aria-label="Minimise">${I.min}</button><button type="button" data-close aria-label="Close">${I.x}</button></span></div>
    <div class="qo-grid" data-grid></div><div class="qo-big" data-pbig hidden><img alt="" data-bigimg><button type="button" class="qo-arr" data-prev aria-label="Previous">${I.back}</button><button type="button" class="qo-arr r" data-next aria-label="Next">${I.fwd}</button><button type="button" class="qo-shut" data-unbig>All prints</button><p data-cap></p></div>
  </section>
  <section class="qo-win qo-sideb" data-app="sideb" style="left:600px;top:140px;width:460px;height:560px" hidden>
    <div class="qo-title" data-drag><b>Side B</b><span class="qo-ctl"><button type="button" data-min aria-label="Minimise">${I.min}</button><button type="button" data-close aria-label="Close">${I.x}</button></span></div>
    <div class="qo-now"><div class="qo-disc" data-disc><i></i></div><div><b data-song></b><span data-band></span><div class="qo-bar2"><i data-prog></i></div><p class="qo-times"><span data-at>0:00</span><span data-len></span></p><div class="qo-play"><button type="button" data-prevt aria-label="Previous track">${svg('<path d="M18 6l-8 6 8 6zM6 6v12"/>')}</button><button type="button" data-pp aria-label="Play">${svg('<path d="M8 5l11 7-11 7z"/>', 22)}</button><button type="button" data-nextt aria-label="Next track">${svg('<path d="M6 6l8 6-8 6zM18 6v12"/>')}</button></div></div></div>
    <ol class="qo-list" data-tracks></ol><p class="qo-foot">The speakers are real. The band is not, so the record plays in silence.</p>
  </section>
  <section class="qo-win qo-set" data-app="set" style="left:520px;top:120px;width:470px;height:470px" hidden>
    <div class="qo-title" data-drag><b>Settings</b><span class="qo-ctl"><button type="button" data-min aria-label="Minimise">${I.min}</button><button type="button" data-close aria-label="Close">${I.x}</button></span></div>
    <form class="qo-form" data-prefs><fieldset><legend>Wallpaper</legend><div class="qo-papers">${Object.entries(PAPERS).map(([k, n]) => `<label><input type="radio" name="paper" value="${k}"${k === prefs.paper ? " checked" : ""}><img alt="" data-thumb="${k}"><span>${n}</span></label>`).join("")}</div></fieldset>
    <label>Screen brightness<input type="range" name="bright" min="0.45" max="1.1" step="0.01" value="${prefs.bright}"></label>
    <label>Keyboard light<input type="range" name="keys" min="0" max="1" step="0.01" value="${prefs.keys}"></label>
    <p class="qo-small">Quire OS 4.2. Up to date, because there is nothing to update.</p></form>
  </section>
</div>
<nav class="qo-dock" aria-label="Dock">${[["leaf", "Leaf, the browser"], ["margin", "Margin, notes"], ["sum", "Sum, a calculator"], ["prints", "Prints, photos"], ["sideb", "Side B, music"], ["dial", "Dial, the time"], ["set", "Settings"]].map(([a, n]) => `<button type="button" data-open="${a}" aria-label="${n}" title="${n.split(",")[0]}">${icon[a]}<i></i></button>`).join("")}</nav>
<div class="qo-lock" data-lock><time data-big></time><p data-date></p><p class="qo-hint">Press any key</p></div>
<div class="qo-glass" aria-hidden="true"></div>`;
  const $ = (s) => el.querySelector(s), all = (s) => [...el.querySelectorAll(s)];
  const api = { el, locked: true };

  /* Time, which is the one thing every screen should get right. */
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone?.replace(/_/g, " ") || "Here";
  const tick = () => {
    const d = new Date(), hm = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    $("[data-time]").textContent = hm; $("[data-big]").textContent = hm; $("[data-day]").textContent = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
    $("[data-date]").textContent = d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    const s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
    $("[data-h]").setAttribute("transform", `rotate(${h * 30})`); $("[data-m]").setAttribute("transform", `rotate(${m * 6})`); $("[data-s]").setAttribute("transform", `rotate(${Math.floor(s) * 6})`); $("[data-zone]").textContent = zone;
    api.greet?.(d);
  };
  navigator.getBattery?.().then((b) => { const put = () => { const n = Math.round(b.level * 100), el2 = el.querySelector(".qo-batt"); el2.lastChild.textContent = `${n}%`; el2.style.setProperty("--lvl", b.level); }; put(); b.addEventListener("levelchange", put); }).catch(() => {});
  tick(); const clock = setInterval(tick, 1000); signal?.addEventListener("abort", () => clearInterval(clock));

  /* Wallpaper and the two settings the hardware listens to. */
  const papers = {}; const paper = (k) => { papers[k] ??= wallpaper(k, 740, 465).toDataURL("image/jpeg", 0.85); return papers[k]; };
  all("[data-thumb]").forEach((i) => (i.src = paper(i.dataset.thumb)));
  const apply = () => { const u = `url(${wallpaper(prefs.paper).toDataURL("image/jpeg", 0.9)})`; $(".qo-paper").style.backgroundImage = u; $("[data-lock]").style.backgroundImage = u; el.dataset.paper = prefs.paper; el.style.setProperty("--bright", prefs.bright); onset?.("paper", prefs.paper); onset?.("bright", prefs.bright); onset?.("keys", prefs.keys); };
  apply();
  on($("[data-prefs]"), "input", (e) => { const t = e.target; prefs[t.name] = t.type === "range" ? +t.value : t.value; save(PREFS, prefs); if (t.name === "paper") apply(); else { el.style.setProperty("--bright", prefs.bright); onset?.(t.name, prefs[t.name]); } });
  on($("[data-prefs]"), "submit", (e) => e.preventDefault());

  /* Windows: raise on click, drag by the title, minimise into the dock. */
  let z = 3; const win = (a) => $(`[data-app="${a}"]`), names = { leaf: "Leaf", margin: "Margin", dial: "Dial", set: "Settings", sum: "Sum", prints: "Prints", sideb: "Side B" };
  const front = (w) => { w.style.zIndex = ++z; $("[data-front]").textContent = names[w.dataset.app]; all(".qo-dock [data-open]").forEach((b) => b.classList.toggle("on", !win(b.dataset.open).hidden)); };
  const open = (a) => { const w = win(a); w.hidden = false; w.classList.remove("qo-gone"); front(w); if (a === "margin") setTimeout(() => $("[data-notes]").focus({ preventScroll: true }), 30); };
  all("[data-open]").forEach((b) => on(b, "click", () => { const w = win(b.dataset.open); if (!w.hidden && +w.style.zIndex === z) { w.hidden = true; front(win("leaf")); } else open(b.dataset.open); }));
  all(".qo-win").forEach((w) => {
    on(w, "pointerdown", () => front(w), { capture: true });
    on(w.querySelector("[data-close]"), "click", () => { w.hidden = true; all(".qo-dock [data-open]").forEach((b) => b.classList.toggle("on", !win(b.dataset.open).hidden)); });
    on(w.querySelector("[data-min]"), "click", () => { w.hidden = true; all(".qo-dock [data-open]").forEach((b) => b.classList.toggle("on", !win(b.dataset.open).hidden)); });
    const bar = w.querySelector("[data-drag]"); let from = null;
    on(bar, "pointerdown", (e) => { if (e.target.closest("button,[role=tab]")) return; const k = el.getBoundingClientRect().width / W || 1; from = { x: e.clientX, y: e.clientY, l: w.offsetLeft, t: w.offsetTop, k }; bar.setPointerCapture(e.pointerId); w.classList.add("qo-moving"); });
    on(bar, "pointermove", (e) => { if (!from) return; w.style.left = `${Math.max(-w.offsetWidth + 120, Math.min(W - 120, from.l + (e.clientX - from.x) / from.k))}px`; w.style.top = `${Math.max(0, Math.min(H - 160, from.t + (e.clientY - from.y) / from.k))}px`; });
    for (const t of ["pointerup", "pointercancel"]) on(bar, t, () => { from = null; w.classList.remove("qo-moving"); });
  });

  /* Notes, kept on this browser. */
  const notes = $("[data-notes]"), count = () => { const n = notes.value.trim() ? notes.value.trim().split(/\s+/).length : 0; $("[data-count]").textContent = `${n} ${n === 1 ? "word" : "words"}. Saved on this browser, nowhere else.`; };
  notes.value = read(NOTES, "Things to do\n\n- Try every key\n- Open three tabs\n- Close the lid on purpose\n"); count(); on(notes, "input", () => { save(NOTES, notes.value); count(); });

  /* Sum: a calculator that also listens to the keyboard. */
  { let shown = "0", held = null, op = null, fresh = true; const lcd = $("[data-lcd]"), calc = win("sum");
    const fmt = (n) => { if (!isFinite(n)) return "Not a number"; const t = +n.toPrecision(12); return Math.abs(t) >= 1e12 ? t.toExponential(6) : String(t); };
    const run = (a, b, o) => ({ "+": a + b, "−": a - b, "×": a * b, "÷": a / b })[o];
    const key = (k) => {
      if (/^\d$/.test(k)) { shown = fresh || shown === "0" ? k : (shown + k).slice(0, 14); fresh = false; }
      else if (k === ".") { if (fresh) { shown = "0."; fresh = false; } else if (!shown.includes(".")) shown += "."; }
      else if (k === "C") { shown = "0"; held = op = null; fresh = true; }
      else if (k === "±") shown = fmt(-parseFloat(shown)); else if (k === "%") shown = fmt(parseFloat(shown) / 100);
      else if ("+−×÷".includes(k)) { if (op && !fresh) shown = fmt(run(held, parseFloat(shown), op)); held = parseFloat(shown); op = k; fresh = true; }
      else if (k === "=") { if (op) { shown = fmt(run(held, parseFloat(shown), op)); op = null; fresh = true; } }
      lcd.textContent = shown; calc.querySelectorAll("[data-k]").forEach((b) => b.classList.toggle("on", b.dataset.k === op && fresh));
    };
    calc.querySelectorAll("[data-k]").forEach((b) => on(b, "click", () => key(b.dataset.k)));
    on(calc, "keydown", (e) => { const k = { "*": "×", "/": "÷", "-": "−", Enter: "=", Escape: "C", Backspace: "C", ",": "." }[e.key] || e.key; if (/^[\d.+=C%]$|^[−×÷]$/.test(k)) { e.preventDefault(); key(k); } });
    on(calc, "pointerdown", () => calc.focus({ preventScroll: true }));
  }

  /* Prints: photographs, which here means pictures of this laptop and the wallpapers. */
  { const pics = [["/sites/quire/home.webp", "The Book 14, shut, on the desk"], ["/sites/quire/make.webp", "Open, in afternoon light"], ["/sites/quire/inside.webp", "Taken apart, for once"], ["/sites/quire/compare.webp", "All three sizes"], ...Object.entries(PAPERS).map(([k, n]) => [paper(k), `Wallpaper: ${n}`])]; let at = 0;
    const grid = $("[data-grid]"), big = $("[data-pbig]"); grid.innerHTML = pics.map(([u, c], i) => `<button type="button" data-pic="${i}"><img src="${u}" alt="${esc(c)}" loading="lazy" decoding="async"></button>`).join("");
    const view = (i) => { at = (i + pics.length) % pics.length; $("[data-bigimg]").src = pics[at][0]; $("[data-cap]").textContent = pics[at][1]; big.hidden = false; };
    grid.querySelectorAll("[data-pic]").forEach((b) => on(b, "click", () => view(+b.dataset.pic))); on($("[data-prev]"), "click", () => view(at - 1)); on($("[data-next]"), "click", () => view(at + 1)); on($("[data-unbig]"), "click", () => (big.hidden = true));
  }

  /* Side B: a record player with a band that does not exist. */
  { const T = [["Hinge", "The Quiet Fans", 214], ["Twenty-Four Sheets", "Marginalia", 187], ["Battery at 87", "The Quiet Fans", 242], ["Esc", "Low Bezel", 166], ["Kettle On", "Marginalia", 201], ["Bristol, 6 a.m.", "Low Bezel", 259]]; let n = 0, t = 0, on2 = false, tick = 0;
    const mm = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, "0")}`, list = $("[data-tracks]"), pp = $("[data-pp]");
    list.innerHTML = T.map(([a, b, l], i) => `<li><button type="button" data-t="${i}"><i>${i + 1}</i><b>${a}</b><span>${b}</span><em>${mm(l)}</em></button></li>`).join("");
    const draw2 = () => { $("[data-song]").textContent = T[n][0]; $("[data-band]").textContent = T[n][1]; $("[data-len]").textContent = mm(T[n][2]); $("[data-at]").textContent = mm(t); $("[data-prog]").style.transform = `scaleX(${t / T[n][2]})`; list.querySelectorAll("[data-t]").forEach((b) => b.classList.toggle("on", +b.dataset.t === n)); $("[data-disc]").classList.toggle("spin", on2); pp.innerHTML = on2 ? svg('<path d="M8 5v14M16 5v14"/>', 22) : svg('<path d="M8 5l11 7-11 7z"/>', 22); pp.setAttribute("aria-label", on2 ? "Pause" : "Play"); };
    const play = (y) => { on2 = y; clearInterval(tick); if (y) tick = setInterval(() => { t += 1; if (t >= T[n][2]) { n = (n + 1) % T.length; t = 0; } draw2(); }, 1000); draw2(); };
    on(pp, "click", () => play(!on2)); on($("[data-nextt]"), "click", () => { n = (n + 1) % T.length; t = 0; draw2(); }); on($("[data-prevt]"), "click", () => { if (t > 3) t = 0; else n = (n + T.length - 1) % T.length, t = 0; draw2(); });
    list.querySelectorAll("[data-t]").forEach((b) => on(b, "click", () => { n = +b.dataset.t; t = 0; play(true); })); signal?.addEventListener("abort", () => clearInterval(tick)); draw2();
  }

  /* The keyboard reports every key, whichever window or page has it. */
  const listen = (w) => w.addEventListener("keydown", (e) => { onkey?.(e.code, true); if (api.locked) api.unlock(); }, { signal });
  const lift = (w) => w.addEventListener("keyup", (e) => onkey?.(e.code, false), { signal });
  on(el, "keydown", () => api.locked && api.unlock());

  api.unlock = () => { if (!api.locked) return; api.locked = false; el.classList.add("qo-open"); };
  api.lock = () => { api.locked = true; el.classList.remove("qo-open"); };
  on($("[data-lock]"), "click", () => api.unlock());

  /* Leaf, the browser. Every tab keeps its own history; only the tab in front has a page loaded. */
  const view = $("[data-view]"), url = $("[data-url]"), bar = $("[data-load]"), list = $("[data-tabs]"); let tabs = [], cur = null, seq = 0, frame = null;
  const label = (u) => { if (!u) return "New tab"; const m = u.match(/^\/templates\/([^/]+)\/?([^/?#]*)/); if (!m) return u; const s = SITES.find((x) => x[0] === m[1]); return (s ? s[1] : m[1]) + (m[2] ? `, ${m[2].replace(/-/g, " ")}` : ""); };
  const show = (u) => (u ? `${location.host}${u}` : "");
  const resolve = (q) => {
    q = q.trim(); if (!q) return null; let path = q.replace(/^https?:\/\/[^/]+/i, "").replace(new RegExp(`^${location.host.replace(/[.]/g, "\\.")}`), "");
    if (path.startsWith("/")) return path.endsWith("/") || path.includes("?") ? path : `${path}/`;
    const k = q.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), s = SITES.find(([slug, name]) => slug === k || name.toLowerCase() === q.toLowerCase() || slug.startsWith(k));
    if (s) return `/templates/${s[0]}/`; if (k === "quire") return "/templates/quire/"; return `about:nowhere?${encodeURIComponent(q)}`;
  };
  const draw = () => {
    list.innerHTML = tabs.map((t) => `<div class="qo-tab${t === cur ? " on" : ""}" role="tab" tabindex="${t === cur ? 0 : -1}" aria-selected="${t === cur}" data-tab="${t.id}"><i>${esc((t.title || label(t.url))[0] || "N")}</i><span>${esc(t.title || label(t.url))}</span><button type="button" data-shut="${t.id}" aria-label="Close ${esc(t.title || label(t.url))}">${I.x}</button></div>`).join("");
    url.value = show(cur?.url); $("[data-back]").disabled = !cur || cur.at <= 0; $("[data-fwd]").disabled = !cur || cur.at >= cur.past.length - 1;
  };
  const start = () => {
    view.innerHTML = `<div class="qo-start"><p class="qo-hello" data-hello></p><form class="qo-ask" data-ask><input name="q" placeholder="Type a name, like Karvane" aria-label="Go to a site" autocomplete="off"></form><div class="qo-tiles">${SITES.map((s) => `<button type="button" class="qo-tile" data-site="${s[0]}"><span><img src="${shot(s)}" alt="" loading="lazy" decoding="async"></span><b>${s[1]}</b><i>${s[2]}</i></button>`).join("")}</div><p class="qo-small">Every site here was made by Tevanza. This laptop is not on the internet, so they are the only ones it knows.</p></div>`;
    api.greet = (d) => { const h = d.getHours(), x = view.querySelector("[data-hello]"); if (x) x.textContent = h < 5 ? "Still up." : h < 12 ? "Good morning." : h < 18 ? "Good afternoon." : "Good evening."; }; api.greet(new Date());
    view.querySelectorAll("[data-site]").forEach((b) => on(b, "click", () => go(`/templates/${b.dataset.site}/`)));
    on(view.querySelector("[data-ask]"), "submit", (e) => { e.preventDefault(); const u = resolve(e.target.q.value); if (u) go(u); });
  };
  const nowhere = (q) => { view.innerHTML = `<div class="qo-note"><h3>Not on this laptop.</h3><p>“${esc(q)}” is somewhere out on the internet, and this Quire has never been there. It is a concept laptop on a concept website. Try one of these instead.</p><div class="qo-chips">${SITES.slice(0, 5).map((s) => `<button type="button" data-site="${s[0]}">${s[1]}</button>`).join("")}</div></div>`; view.querySelectorAll("[data-site]").forEach((b) => on(b, "click", () => go(`/templates/${b.dataset.site}/`))); };
  const mirror = () => { view.innerHTML = `<div class="qo-note"><h3>That is this page.</h3><p>Opening the Quire website on the Quire would put a laptop on the desk on the laptop on the desk. We tried it. It went on for some time.</p></div>`; };
  const load = () => {
    frame?.remove(); frame = null; bar.className = "qo-load"; const u = cur?.url;
    if (!u) return start(); if (u.startsWith("about:nowhere")) return nowhere(decodeURIComponent(u.split("?")[1] || "")); if (u.startsWith("/templates/quire")) return mirror();
    view.innerHTML = ""; frame = document.createElement("iframe"); frame.title = label(u); frame.src = u; frame.setAttribute("loading", "eager"); view.append(frame); bar.className = "qo-load go"; const tab = cur;
    frame.addEventListener("load", () => {
      bar.className = "qo-load done"; let w; try { w = frame.contentWindow; const p = w.location.pathname + w.location.search; tab.title = (w.document.title.split(", a template")[0].split(", ").pop() || label(p)).trim(); if (p !== tab.past[tab.at] && p !== "blank") { tab.past = tab.past.slice(0, tab.at + 1); tab.past.push(p); tab.at++; tab.url = p; } listen(w); lift(w); w.addEventListener("pointerdown", () => front(win("leaf")), { signal }); } catch { /* left this website */ } draw();
    }, { signal });
  };
  const go = (u, tab = cur) => { tab.past = tab.past.slice(0, tab.at + 1); tab.past.push(u); tab.at = tab.past.length - 1; tab.url = u; tab.title = ""; draw(); load(); };
  const make = (u = null, quiet = false) => { const t = { id: ++seq, url: u, past: [u], at: 0, title: "" }; tabs.push(t); if (!quiet) { cur = t; draw(); load(); } return t; };
  const pick = (t) => { if (t === cur) return; cur = t; draw(); load(); };
  const shut = (t) => { const i = tabs.indexOf(t); tabs.splice(i, 1); if (!tabs.length) make(); else if (t === cur) { cur = tabs[Math.max(0, i - 1)]; draw(); load(); } else draw(); };
  on(list, "click", (e) => { const s = e.target.closest("[data-shut]"); if (s) return shut(tabs.find((t) => t.id === +s.dataset.shut)); const t = e.target.closest("[data-tab]"); if (t) pick(tabs.find((x) => x.id === +t.dataset.tab)); });
  on(list, "keydown", (e) => { const i = tabs.indexOf(cur), k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); pick(tabs[(i + k + tabs.length) % tabs.length]); list.querySelector(".on")?.focus(); });
  on($("[data-newtab]"), "click", () => { make(); setTimeout(() => view.querySelector("[data-ask] input")?.focus({ preventScroll: true }), 30); });
  on($("[data-back]"), "click", () => { if (cur.at > 0) { cur.url = cur.past[--cur.at]; cur.title = ""; draw(); load(); } });
  on($("[data-fwd]"), "click", () => { if (cur.at < cur.past.length - 1) { cur.url = cur.past[++cur.at]; cur.title = ""; draw(); load(); } });
  on($("[data-again]"), "click", () => load());
  on($("[data-go]"), "submit", (e) => { e.preventDefault(); const u = resolve(url.value); if (u) go(u); url.blur(); });
  on(url, "focus", () => url.select());
  make(); make("/templates/long-sunday/", true); make("/templates/karvane/", true); draw();
  front(win("leaf"));

  /** A frame: unloads the page in front, so that a closed lid is a quiet lid. */
  api.sleep = (yes) => { if (yes) { frame?.remove(); frame = null; } else if (!frame && cur?.url?.startsWith("/templates/") && !cur.url.startsWith("/templates/quire")) load(); };
  api.focus = () => { (cur?.url ? url : view.querySelector("[data-ask] input") || url).focus({ preventScroll: true }); };
  api.prefs = prefs;
  return api;
}
