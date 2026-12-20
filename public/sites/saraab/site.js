/* Saraab Air. The home page is one scroll-directed flight into Dubai; the rest of the site keeps the aircraft, the globe and the city close. */
const V = "?v=11", HERE = "/sites/saraab/";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)], on = (el, t, f, o = {}) => el?.addEventListener(t, f, { signal, ...o });
  const box = $("[data-set]"), load = $("[data-load]");
  const progress = (k) => { const n = Math.round(k * 100); if (load && n > +load.textContent) load.textContent = n; };
  const fail = (e) => { if (e) console.warn(e); if (box) box.dataset.three = "none"; };
  const dests = JSON.parse($("[data-dests]")?.textContent || "[]");

  if (page === "home") {
    const sec = $("[data-flight]"), chs = all("[data-ch]"), steps = all("[data-jump]"), bar = $("[data-bar]"), hud = Object.fromEntries(all("[data-hud]").map((e) => [e.dataset.hud, e]));
    let flight = null, p = 0, current = -1;
    const read = () => { const r = sec.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
    const show = () => {
      p = read(); flight?.set(p);
      if (!flight) itinerary(p);
    };
    let lastProgress = -1;
    const itinerary = (p) => {
      if (lastProgress === p) return;
      lastProgress = p;
      const i = Math.max(0, chs.findIndex((c) => p >= +c.dataset.at && p < +c.dataset.to));
      // Map unequal flight segments to equally spaced stops on the itinerary.
      const start = +chs[i].dataset.at, end = Math.min(1, +chs[i].dataset.to);
      const route = (i + clamp((p - start) / (end - start))) / chs.length;
      bar.parentElement.style.setProperty("--progress", route.toFixed(4));
      if (i !== current) { current = i; chs.forEach((c, k) => c.classList.toggle("on", k === i)); steps.forEach((s, k) => (k === i ? s.setAttribute("aria-current", "step") : s.removeAttribute("aria-current"))); }
    };
    // The part of the picture no words cover: the aircraft is kept inside it.
    const hudEl = $(".sa-hud"), routeEl = $(".sa-route"), chapEl = $(".sa-chapters"), dragEl = $(".sa-flight .sa-drag"), navEl = $(".sa-top");
    const frame = () => {
      if (!flight) return;
      const b = box.getBoundingClientRect(), W = b.width, H = b.height, r = (e) => e?.getBoundingClientRect();
      const hud = r(hudEl), route = r(routeEl), nav = r(navEl), drag = dragEl && getComputedStyle(dragEl).display !== "none" ? r(dragEl) : null;
      let top = Math.max(hud ? hud.bottom : 0, nav ? nav.bottom : 0) - b.top + 14, bottom = Math.min(route ? route.top : b.bottom, drag ? drag.top : b.bottom) - b.top - 14, left = 16, right = W - 16;
      if (W > 760) { const c = r(chapEl); left = Math.max(left, Math.min(c.right, ...chs.map((e) => e.getBoundingClientRect().right)) - b.left + 28); }
      else bottom = Math.min(bottom, Math.min(...chs.map((e) => { const q = e.getBoundingClientRect(); return q.top - (e.classList.contains("on") ? 0 : q.height * 0.1); })) - b.top - 14);
      flight.frame({ x: left, y: top, w: Math.max(40, right - left), h: Math.max(40, bottom - top) });
    };
    on(window, "scroll", show, { passive: true }); on(window, "resize", () => { show(); frame(); }); show();
    steps.forEach((s) => on(s, "click", () => { const r = sec.getBoundingClientRect(), y = scrollY + r.top + +s.dataset.jump * (r.height - innerHeight); scrollTo({ top: y, behavior: still() ? "auto" : "smooth" }); }));
    const fmt = (n) => Math.round(n).toLocaleString("en-GB");
    const tick = () => {
      if (signal.aborted) return;
      if (flight) { const s = flight.read(); itinerary(s.t); hud.alt.textContent = fmt(Math.round(s.alt * .3281) * 10); hud.spd.textContent = fmt(s.spd); hud.hdg.textContent = String(Math.round(s.hdg) || 360).padStart(3, "0"); const m = 31 + s.t * 39; hud.clock.textContent = `${17 + Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, "0")}`; }
      requestAnimationFrame(tick);
    };
    import(HERE + "flight.js" + V).then(async ({ fly }) => { flight = await fly(box, { signal, progress }); if (!flight) return fail(); box.saraab = flight; frame(); flight.jump(read()); show(); tick(); document.fonts?.ready.then(frame); }).catch(fail);
  }

  if (page === "fleet") {
    const views = all("[data-view]"), plan = $("[data-plan]"), pick = $("[data-pick]"); let hangar = null;
    const setView = (v) => { views.forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === v)); hangar?.view(v); };
    views.forEach((b) => on(b, "click", () => setView(b.dataset.view)));
    const cls = () => root.querySelector("[name=cls]:checked")?.value;
    on($(".sa-classes"), "change", () => { plan.dataset.cls = cls(); hangar?.highlight(cls()); if (hangar && hangar.mode !== "cabin") setView("cabin"); });
    plan.dataset.cls = cls();
    on(plan, "change", (e) => { const v = e.target.value, c = e.target.dataset.cls; pick.textContent = `Seat ${v}. ${{ first: "A suite, with a door you can close on everyone.", business: "Business, on the aisle, flat by midnight.", economy: /[AK]$/.test(v) ? "Economy, by the window. Good choice for the Palm on the way in." : /[CDGH]$/.test(v) ? "Economy, on the aisle. Legs out, elbows in." : "Economy, in the middle. Brave." }[c]}`; const r = root.querySelector(`[name=cls][value=${c}]`); if (r && !r.checked) { r.checked = true; plan.dataset.cls = c; } hangar?.seat(v, c); if (hangar && hangar.mode !== "cabin") setView("cabin"); });
    import(HERE + "hangar.js" + V).then(async ({ hangar: make }) => { hangar = await make(box, { signal, progress }); if (!hangar) return fail(); hangar.highlight(null); }).catch(fail);
  }

  if (page === "routes") {
    const list = all("[data-dest]"), detail = $("[data-detail]"), f = $("[data-filter]"), out = $("[data-hours]"); let globe = null;
    const pickDest = (id, quiet) => {
      const d = dests.find((x) => x.id === id); if (!d) return; list.forEach((b) => b.setAttribute("aria-pressed", b.dataset.dest === id));
      detail.innerHTML = `<p class="sa-meta">DXB to ${d.code} · ${d.time} · ${d.km.toLocaleString("en-GB")} km</p><h2>${d.city}</h2><p>${d.line}</p><p><a href="/templates/saraab/book/?to=${d.id}">Fares from AED ${d.from.toLocaleString("en-GB")}</a></p>`;
      globe?.focus(id, quiet);
    };
    list.forEach((b) => { on(b, "click", () => pickDest(b.dataset.dest)); on(b, "mouseenter", () => globe?.hover(b.dataset.dest)); on(b, "mouseleave", () => globe?.hover(null)); });
    const filter = () => { const h = +f.h.value; out.textContent = `${h} h`; list.forEach((b) => (b.parentElement.hidden = +b.dataset.h >= h)); globe?.limit(h); };
    on(f, "input", filter); on(f, "submit", (e) => e.preventDefault()); filter(); pickDest("lhr", true);
    import(HERE + "globe.js" + V).then(async ({ globe: make }) => { globe = await make(box, { signal, progress, dests, onPick: (id) => pickDest(id) }); if (!globe) return fail(); filter(); globe.focus("lhr", true); }).catch(fail);
  }

  if (page === "stopover") {
    const btns = all("[data-place]"), tods = all("[data-tod]"); let map = null;
    const go = (id) => { btns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.place === id)); map?.fly(id); };
    btns.forEach((b) => on(b, "click", () => go(b.dataset.place)));
    tods.forEach((b) => on(b, "click", () => { tods.forEach((x) => x.setAttribute("aria-pressed", x === b)); map?.time(+b.dataset.tod); }));
    import(HERE + "explore.js" + V).then(async ({ explore }) => { map = await explore(box, { signal, progress, start: "khalifa" }); if (!map) return fail(); }).catch(fail);
  }

  if (page === "book") {
    const form = $("[data-book]"), status = $("[data-status]"), pass = $("[data-pass]"), mine = $("[data-mine]"), mineStatus = $("[data-mine-status]"), tabs = all("[data-tab]");
    const iso = (d) => d.toISOString().slice(0, 10), today = new Date(), soon = new Date(today.getTime() + 14 * 864e5), later = new Date(today.getTime() + 24 * 864e5);
    form.out.value = iso(soon); form.back.value = iso(later); form.out.min = form.back.min = iso(today);
    const want = new URLSearchParams(location.search).get("to"); if (want && dests.some((d) => d.id === want)) form.to.value = want;
    const syncTrip = () => { const one = form.trip.value === "one"; root.querySelector("[data-back]").hidden = one; };
    on(form, "change", syncTrip); syncTrip();
    on($("[data-swap]"), "click", () => { const a = form.from.value, b = form.to.value; form.from.value = b; form.to.value = a; });
    const name = (id) => (id === "dxb" ? { city: "Dubai", code: "DXB" } : dests.find((d) => d.id === id));
    on(form, "submit", (e) => {
      e.preventDefault(); [form.out, form.back].forEach((i) => i.removeAttribute("aria-invalid"));
      const a = form.from.value, b = form.to.value, pax = +form.pax.value, cabin = form.cabin.value;
      if (a === b) { status.textContent = "That is the same airport twice. We admire the commitment, but the flight would be very short."; pass.hidden = true; return; }
      if (a !== "dxb" && b !== "dxb") { status.textContent = "Every Saraab flight goes through Dubai. Pick Dubai at one end, or choose 'With a Dubai stopover' and we will pretend."; if (form.trip.value !== "stop") { pass.hidden = true; return; } }
      if (!form.out.value) { form.out.setAttribute("aria-invalid", "true"); form.out.focus(); status.textContent = "Pick a day to leave."; return; }
      if (form.trip.value !== "one" && form.back.value && form.back.value < form.out.value) { form.back.setAttribute("aria-invalid", "true"); form.back.focus(); status.textContent = "You come back before you leave. Even we cannot sell that."; return; }
      const d = dests.find((x) => x.id === (a === "dxb" ? b : a)) || dests[0], base = d.from * ({ economy: 0.42, business: 1, first: 2.3 }[cabin]) * (form.trip.value === "one" ? 0.62 : 1), total = Math.round((base * pax) / 10) * 10;
      const A = name(a), B = name(b), seat = { economy: "31K", business: "5A", first: "1A" }[cabin], when = new Date(form.out.value + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
      status.textContent = `Found it: SR ${String(dests.indexOf(d) + 1).padStart(3, "0")}, ${d.time}, AED ${total.toLocaleString("en-GB")} for ${pax === 1 ? "one" : pax}. This is a concept site and Saraab Air is not an airline, so nothing has been booked and nobody has been charged.`;
      pass.hidden = false;
      pass.innerHTML = `<div class="main"><p class="sa-k" style="color:#f2c14b;margin:0">Boarding pass, not valid anywhere</p><div class="cities"><span>${A.code}</span><i></i><span>${B.code}</span></div><dl><div><dt>Flight</dt><dd>SR ${String(dests.indexOf(d) + 1).padStart(3, "0")}</dd></div><div><dt>Date</dt><dd>${when}</dd></div><div><dt>Seat</dt><dd>${seat}</dd></div><div><dt>Gate</dt><dd>${"ABCDE"[dests.indexOf(d) % 5]}${(dests.indexOf(d) % 9) + 1}</dd></div></dl></div><div class="stub"><p class="fare">AED ${total.toLocaleString("en-GB")}</p><p>${pax} × ${{ economy: "Economy", business: "Business", first: "Suite" }[cabin]}</p><div class="bars" aria-hidden="true"></div></div>`;
    });
    const setTab = (k) => { tabs.forEach((t) => { const me = t.dataset.tab === k; t.setAttribute("aria-selected", me); t.tabIndex = me ? 0 : -1; }); form.hidden = k !== "new"; mine.hidden = k !== "mine"; pass.hidden = true; };
    tabs.forEach((t) => { on(t, "click", () => setTab(t.dataset.tab)); on(t, "keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const o = tabs.find((x) => x !== t); o.focus(); setTab(o.dataset.tab); } }); });
    on(mine, "submit", (e) => { e.preventDefault(); const ref = mine.ref.value.trim().toUpperCase(); mineStatus.textContent = ref.length === 6 ? `No booking ${ref}. There never is: Saraab Air is a concept and has never flown anyone anywhere. Your trip is safe in your imagination.` : "Booking references have six letters and numbers. Ours have none, but humour us."; });
  }
}

export function motion({ root, page, gsap }) {
  const q = (s) => [...root.querySelectorAll(s)];
  if (page === "fleet") gsap.from(q(".sa-fleet-copy > *"), { y: 24, opacity: 0, duration: 1, stagger: 0.08, ease: "power3.out" });
  if (page === "routes") gsap.from(q(".sa-routes-copy > *"), { y: 24, opacity: 0, duration: 1, stagger: 0.07, ease: "power3.out" });
  if (page === "stopover") gsap.from(q(".sa-stop-list > *"), { y: 24, opacity: 0, duration: 1, stagger: 0.07, ease: "power3.out" });
  if (page === "book") gsap.from(q(".sa-book > *"), { y: 24, opacity: 0, duration: 1, stagger: 0.08, ease: "power3.out" });
  q(".sa-card, .sa-facts > div, .sa-livery li").forEach((el, i) => gsap.from(el, { y: 40, opacity: 0, duration: 1, delay: (i % 3) * 0.08, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" } }));
}
