/* Kickfold. Shoes lean towards the pointer, a flat sheet folds as you scroll, and the draw is real SHA-256. */
const inr = (n) => `₹${n.toLocaleString("en-IN")}`;
const store = "kickfold-bag";
const read = () => { try { return JSON.parse(sessionStorage.getItem(store)) || []; } catch { return []; } };
/** Sizes that have sold out, always the same ones for the same shoe. */
const gone = (id, n) => ((id.length * 7 + n * 5 + id.charCodeAt(0)) % 6) === 0;
/** Friday at 7 PM in India, `k` weeks from the next one. */
const friday = (k = 0) => { const now = new Date(Date.now() + 198e5); const d = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + ((5 - now.getUTCDay() + 7) % 7), 13, 30); return (d < Date.now() ? d + 6048e5 : d) + k * 6048e5; };

export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)];
  const on = (el, t, f) => el?.addEventListener(t, f, { signal });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shoes = JSON.parse($("[data-shoes]").textContent);
  const asked = new URLSearchParams(location.search);
  let bag = read().filter((l) => shoes.some((s) => s.id === l.id));
  const save = () => { try { sessionStorage.setItem(store, JSON.stringify(bag)); } catch { /* private window */ } count(); };
  const count = () => { $("[data-count]").textContent = bag.reduce((n, l) => n + l.n, 0); };
  count();
  const say = (f, t) => on(f, "submit", (e) => { e.preventDefault(); f.querySelector("[role=status]").textContent = t; });
  say($("[data-news]"), "Thank you. This is a concept website, so nothing was sent.");

  if (page === "home") {
    const big = $("[data-heroimg]"), first = big.src;
    all("[data-swap]").forEach((b, i) => on(b, "click", () => {
      all("[data-swap]").forEach((o) => o.setAttribute("aria-pressed", o === b));
      const next = i ? `/sites/kickfold/${b.dataset.swap}-three.webp` : first;
      const go = () => { big.src = next; big.alt = b.ariaLabel; };
      if (still) return go();
      big.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(-40%) rotate(-14deg)", opacity: 0 }], { duration: 260, easing: "ease-in", fill: "forwards" }).finished.then(() => { go(); big.animate([{ transform: "translateX(45%) rotate(12deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 620, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" }); });
    }));
    const v = $("[data-film] video"), p = $("[data-play]"), tell = () => { p.textContent = v.paused ? "Play" : "Pause"; };
    on(p, "click", () => (v.paused ? v.play() : v.pause())); on(v, "play", tell); on(v, "pause", tell);
    if (!still) { const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.35 }); io.observe(v); signal.addEventListener("abort", () => io.disconnect()); }
    const r = $(".rail"); let down = null;
    all("[data-rail]").forEach((b) => on(b, "click", () => r.scrollBy({ left: b.dataset.rail * r.clientWidth * 0.7, behavior: still ? "auto" : "smooth" })));
    on(r, "pointerdown", (e) => { if (e.pointerType === "mouse") down = [e.clientX, r.scrollLeft]; });
    on(window, "pointermove", (e) => { if (!down) return; const d = e.clientX - down[0]; if (Math.abs(d) > 6) r.classList.add("drag"); r.scrollLeft = down[1] - d; });
    on(window, "pointerup", () => { down = null; setTimeout(() => r.classList.remove("drag"), 30); });
    on(r, "dragstart", (e) => e.preventDefault());
  }

  if (!still) all("[data-tilt]").forEach((box) => {
    on(box.parentElement, "pointermove", (e) => { const b = box.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5; box.style.setProperty("transition", "transform .5s ease-out"); box.style.transform = `perspective(1200px) rotateY(${x * 14}deg) rotateX(${-y * 9}deg) translate(${x * 14}px, ${y * 10}px)`; });
    on(box.parentElement, "pointerleave", () => { box.style.transform = ""; });
  });

  if (page === "shop") {
    const cards = all("[data-grid] .kf-card"), grid = $("[data-grid]"), q = (asked.get("q") || "").trim().toLowerCase();
    if (q) $(".find input").value = q;
    const draw = () => {
      const pick = (n) => all(`[name="${n}"]:checked`).map((i) => i.value), cut = pick("cut"), tone = pick("tone"), size = pick("size")[0];
      const order = $("[data-sort]").value; const list = order ? [...cards].sort((a, b) => (a.dataset.price - b.dataset.price) * (order === "up" ? 1 : -1)) : cards;
      let n = 0;
      list.forEach((c) => { const id = new URL(c.href).searchParams.get("p"); c.hidden = (cut.length && !cut.includes(c.dataset.cut)) || (tone.length && !tone.includes(c.dataset.tone)) || (size && gone(id, +size)) || (q && !c.textContent.toLowerCase().includes(q)); n += !c.hidden; });
      grid.append(...list); $("[data-n]").textContent = n; $("[data-none]").hidden = n > 0;
    };
    on($("[data-filters]"), "change", draw); on($("[data-sort]"), "change", draw);
    on($("[data-clear]"), "click", () => { all("[data-filters] input").forEach((i) => (i.checked = false)); draw(); });
    const t = $("[data-tog]"); const shut = (y) => { $(".cols").classList.toggle("shut", y); t.setAttribute("aria-expanded", !y); t.textContent = y ? "Show filters" : "Hide filters"; };
    on(t, "click", () => shut(!$(".cols").classList.contains("shut"))); if (innerWidth < 960) shut(true); draw();
  }

  if (page === "shoe") {
    const id = asked.get("p"), i = Math.max(0, shoes.findIndex((s) => s.id === id)), me = shoes[i], art = all("[data-shoe]")[i];
    all("[data-shoe]").forEach((a) => (a.hidden = a !== art));
    art.querySelectorAll(".sz input").forEach((r) => { r.disabled = gone(me.id, +r.value); });
    art.querySelectorAll("[data-angle]").forEach((b) => on(b, "click", () => {
      art.querySelectorAll("[data-angle]").forEach((o) => o.setAttribute("aria-pressed", o === b));
      const im = art.querySelector("[data-big] img"); im.src = `/sites/kickfold/${b.dataset.angle}.webp`;
      if (!still) im.animate([{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" });
    }));
    const f = art.querySelector("[data-add]");
    on(f, "submit", (e) => { e.preventDefault(); const z = +f.querySelector(":checked").value; const l = bag.find((x) => x.id === me.id && x.z === z); if (l) l.n++; else bag.push({ id: me.id, z, n: 1 }); save(); f.querySelector("[role=status]").innerHTML = `Size ${z} is in. <a href="/templates/kickfold/bag/">Open the bag</a>`; });
    let k = 0; all("[data-also] .kf-card").forEach((c, n) => { c.hidden = n === i || shoes[n].cut !== me.cut || k++ > 2; });
    const foot = $("[data-foot]"), wide = $("[data-wide]");
    $("[data-ticks]").innerHTML = Array.from({ length: 31 }, (_, n) => `<path d="M${6 + n * 10.93} 60v${n % 5 ? -7 : -14}"/>`).join("");
    const fit = () => {
      const cm = +foot.value, eu = Math.min(46, Math.max(36, Math.round((cm + 1.2) * 1.5) + (wide.checked ? 1 : 0)));
      $("[data-cm]").textContent = `${cm.toFixed(1)} cm`; $("[data-eu]").textContent = eu; $("[data-ruler]").setAttribute("d", `M6 60H${6 + cm * 10.93}M6 34V86M${6 + cm * 10.93} 34V86`);
      $("[data-conv]").textContent = `UK ${eu - 34}, about. ${wide.checked ? "One size up, because the folds do not stretch sideways." : "Between two sizes, take the larger one."} ${gone(me.id, eu) ? `${me.name} is sold out in ${eu}.` : `${me.name} has ${eu} in stock.`}`;
    };
    on(foot, "input", fit); on(wide, "change", fit); fit();
  }

  if (page === "draw") {
    const order = ["night-shift", "paper", "tarmac", "brick-high"], name = (id) => shoes.find((s) => s.id === id).name;
    const week = Math.floor(friday() / 6048e5), list = order.map((_, k) => order[(week + k) % 4]);
    $("[data-shoename]").textContent = name(list[0]);
    if (list[0] !== "night-shift") { const d = $("[data-drawimg]"); d.src = `/sites/kickfold/${list[0]}-three.webp`; d.alt = name(list[0]); }
    $("[data-fridays]").innerHTML = list.map((id, k) => `<li><img src="/sites/kickfold/${id}-side.webp" alt="${name(id)}"><h3>${name(id)}</h3><span>${new Date(friday(k)).toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" })}, 7 PM</span></li>`).join("");
    const tick = () => { let s = Math.max(0, Math.floor((friday() - Date.now()) / 1000)); const put = (u, v) => { $(`[data-u="${u}"]`).textContent = String(v).padStart(2, "0"); }; put("days", Math.floor(s / 86400)); put("hours", Math.floor(s / 3600) % 24); put("min", Math.floor(s / 60) % 60); put("sec", s % 60); };
    tick(); const iv = setInterval(tick, 1000); signal.addEventListener("abort", () => clearInterval(iv));
    say($("[data-enter]"), "You would be in. This is a concept website, so nothing was sent.");
    const f = $("[data-proof]");
    const run = async (e) => {
      e?.preventDefault();
      const names = [...new Set(f.list.value.split("\n").map((s) => s.trim()).filter(Boolean))].slice(0, 40);
      const rows = await Promise.all(names.map(async (n) => { const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${f.word.value}|${n}`)); return [n, [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("")]; }));
      rows.sort((a, b) => (a[1] < b[1] ? -1 : 1));
      const k = +f.k.value; $("[data-k]").textContent = k;
      $("[data-res]").replaceChildren(...rows.map(([n, h], i) => { const li = document.createElement("li"), a = document.createElement("span"), b = document.createElement("span"), c = document.createElement("code"); a.textContent = n; b.textContent = i < k ? "Wins" : ""; c.textContent = h; li.className = i < k ? "win" : ""; li.append(a, b, c); if (!still) li.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: i * 45, fill: "backwards", easing: "cubic-bezier(.16,1,.3,1)" }); return li; }));
    };
    on(f, "submit", run); on(f.k, "input", run); on(f.word, "input", run); run();
  }

  if (page === "again") {
    const fix = { sole: ["New sole", 2100, "Old thread out, new rubber on."], laces: ["New laces", 150, "Any colour we have. Say which."], heel: ["Heel darned", 650, "Same yarn, worked in by hand."], toe: ["Toe re-steamed", 400, "The creases wake up again."], wash: ["Deep clean", 350, "Cold water, soft brush, two days in the shade."] };
    const picked = new Set();
    const draw = () => { const u = $("[data-bill]"); u.innerHTML = picked.size ? [...picked].map((k) => `<li><span>${fix[k][0]}</span><span>${inr(fix[k][1])}</span><small>${fix[k][2]}</small></li>`).join("") : `<li class="mt">Nothing yet.</li>`; $("[data-rt]").textContent = inr([...picked].reduce((n, k) => n + fix[k][1], 0)); };
    all("[data-spot]").forEach((b) => on(b, "click", () => { const k = b.dataset.spot; picked.has(k) ? picked.delete(k) : picked.add(k); b.setAttribute("aria-pressed", picked.has(k)); draw(); }));
    $("[data-spot]").click();
    on($("[data-post]"), "click", (e) => { e.preventDefault(); e.currentTarget.textContent = "A box would be on its way"; });
  }

  if (page === "bag") {
    const draw = () => {
      const box = $("[data-lines]"), sum = bag.reduce((n, l) => n + l.n * shoes.find((s) => s.id === l.id).price, 0);
      $("[data-sub]").textContent = $("[data-tot]").textContent = inr(sum); $("[data-pay]").hidden = !bag.length; $("[data-pay]").style.display = bag.length ? "" : "none";
      if (!bag.length) { box.innerHTML = `<p>Nothing in here yet. <a href="/templates/kickfold/shop/" style="text-decoration:underline">Look at all eight</a></p>`; return; }
      box.replaceChildren(...bag.map((l, i) => { const s = shoes.find((x) => x.id === l.id), d = document.createElement("div"); d.className = "lnb"; d.innerHTML = `<img src="/sites/kickfold/${s.id}-side.webp" alt=""><div><h3>${s.name}</h3><p>${s.cut} cut, size ${+l.z}</p><div class="q"><button type="button" aria-label="One fewer">−</button><span>${+l.n}</span><button type="button" aria-label="One more">+</button></div></div><b>${inr(s.price * l.n)}</b>`; d.querySelectorAll("button").forEach((b, k) => on(b, "click", () => { l.n += k ? 1 : -1; if (l.n < 1) bag.splice(i, 1); save(); draw(); })); return d; }));
    };
    draw(); say($("[data-pay]"), "Thank you. This is a concept website, so nothing was ordered or charged.");
  }
}

export function motion({ root, page, gsap, ScrollTrigger, SplitText }) {
  const all = gsap.utils.selector(root);
  all("[data-in]").forEach((h) => { const s = SplitText.create(h, { type: "lines", mask: "lines" }); gsap.set(h, { opacity: 1 }); gsap.from(s.lines, { yPercent: 110, duration: 0.9, stagger: 0.1, ease: "power4.out", onComplete: () => s.revert() }); });
  if (page === "home") {
    gsap.from(".stagek img", { xPercent: 60, rotate: 16, opacity: 0, duration: 1.1, ease: "power4.out", clearProps: "transform,opacity" });
    gsap.from(".pickr button", { y: 30, opacity: 0, stagger: 0.05, duration: 0.6, delay: 0.5, ease: "power3.out", clearProps: "all" });
    gsap.to(".stagek", { yPercent: 22, ease: "none", immediateRender: false, scrollTrigger: { trigger: ".kf-hero", start: "top top", end: "bottom top", scrub: true } });
  }
  all(".tiles article, .kf-card, .lives li, .cal li").forEach((c) => gsap.from(c, { opacity: 0, y: 36, duration: 0.7, ease: "power3.out", clearProps: "opacity,transform", scrollTrigger: { trigger: c, start: "top 95%" } }));
  if (page === "home") all(".onesheet").forEach((s) => { const q = gsap.utils.selector(s); gsap.timeline({ scrollTrigger: { trigger: s, start: "top 70%" } }).fromTo(q("[data-draw]"), { strokeDasharray: "1 1", strokeDashoffset: 1, fillOpacity: 0 }, { strokeDashoffset: 0, fillOpacity: 1, duration: 1.6, ease: "power2.inOut" }).fromTo(q("[data-fold]"), { strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, stagger: 0.07 }, "-=.5").from(q("circle"), { attr: { r: 0 }, stagger: 0.04, duration: 0.3 }, "-=.4"); });
  if (page === "fold") {
    const box = all("[data-folding]")[0], li = all("[data-stepf]"); box.classList.add("live");
    const mark = (n) => li.forEach((l, i) => l.classList.toggle("on", i === n)); mark(0);
    const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".pinf", start: "top 54px", end: "+=2600", pin: true, scrub: 0.6, onUpdate: (s) => mark(Math.min(3, Math.floor(s.progress * 4.1))) } });
    tl.fromTo(".art [data-draw]", { strokeDasharray: "1 1", strokeDashoffset: 1, fillOpacity: 0 }, { strokeDashoffset: 0, fillOpacity: 1, duration: 1 })
      .from(".art circle", { attr: { r: 0 }, stagger: 0.03, duration: 0.1 }, 0.8)
      .fromTo(".art [data-fold]", { strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.1, duration: 0.35 }, 1.05)
      .to(".art .sheet", { rotateX: 62, rotateZ: -24, scale: 0.72, duration: 0.8 }, 2.1).to(".art .sheet", { scaleX: 0.34, opacity: 0, duration: 0.5 }, 2.6)
      .fromTo("[data-done]", { opacity: 0, scale: 0.6, rotate: -22 }, { opacity: 1, scale: 1, rotate: 0, duration: 0.8 }, 2.75).to({}, { duration: 0.5 });
  }
  ScrollTrigger.refresh();
}
