/* Parley. The page talks: replies are typed, panels breathe open, and the sun keeps setting behind it all. */
const tones = ["Brisk", "Plain", "Warm"];
const inr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const on = (el, type, fn) => el?.addEventListener(type, fn, { signal });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const docs = JSON.parse($("[data-docs]").textContent);
  // Columns in a help page: 3 plain, 4 brisk, 5 warm
  const voice = (doc, t) => doc[[4, 3, 5][t]];

  for (const acc of all("[data-acc]")) on(acc, "click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const open = b.getAttribute("aria-expanded") === "true";
    acc.querySelectorAll("button").forEach((x) => {
      const yes = x === b && !open;
      x.setAttribute("aria-expanded", yes);
      root.querySelector(`#${x.getAttribute("aria-controls")}`).inert = !yes;
    });
  });

  let typer;
  const type = (el, text) => {
    clearInterval(typer);
    if (still) { el.textContent = text; return; }
    let i = 0;
    typer = setInterval(() => { el.textContent = text.slice(0, (i += 2)); if (i >= text.length) clearInterval(typer); }, 16);
  };
  signal.addEventListener("abort", () => clearInterval(typer));
  on($("[data-tone]"), "input", (e) => type($("[data-said]"), voice(docs[2], +e.target.value)));

  // The demo: match words against the shop's help pages, and admit it when nothing fits
  const ask = $("[data-ask]");
  if (ask) {
    const feed = $("[data-feed]");
    const tone = $("[data-tone2]");
    let lastDoc = null, lastReply = null;
    const add = (cls, text) => { const p = document.createElement("p"); p.className = cls; p.textContent = text; feed.append(p); feed.scrollTop = feed.scrollHeight; return p; };
    const find = (q) => {
      const words = q.toLowerCase().match(/[a-z]+/g) || [];
      const best = docs.map((d) => [words.filter((w) => d[2].split(" ").includes(w)).length, d]).sort((a, b) => b[0] - a[0])[0];
      return best[0] > 0 ? best[1] : null;
    };
    const unsure = ["That isn't in our pages. I've asked Meera.", "I can't find that in our help pages, so I won't guess. I have passed it to Meera, who is in from 11.", "Good question, and I honestly don't know! I've asked Meera to write back to you. She's in from 11."];
    const send = (q) => {
      add("them", q);
      const wait = add("us typing", "");
      wait.innerHTML = "<i></i><i></i><i></i>";
      wait.setAttribute("aria-label", "Parley is typing");
      const timer = setTimeout(() => {
        wait.remove();
        const d = find(q);
        lastDoc = d;
        all("[data-doc]").forEach((a) => a.classList.toggle("lit", a.dataset.doc === d?.[0]));
        lastReply = add("us", d ? voice(d, +tone.value) : unsure[+tone.value]);
        add("src", d ? `From "${d[1]}"` : "No page matched, so a person was called");
      }, still ? 0 : 900);
      signal.addEventListener("abort", () => clearTimeout(timer));
    };
    on(ask, "submit", (e) => { e.preventDefault(); const q = ask.q.value.trim(); if (q) send(q); ask.reset(); });
    on($("[data-sug]"), "click", (e) => e.target.closest("button") && send(e.target.textContent));
    on(tone, "input", () => {
      $("[data-tonen]").textContent = tones[+tone.value];
      if (lastReply) type(lastReply, lastDoc ? voice(lastDoc, +tone.value) : unsure[+tone.value]);
    });
  }

  on($("[data-lims]"), "change", () => { $("[data-limn]").textContent = `${all("[data-lims] input:checked").length} of 5 subjects answered without you`; });

  const n = $("[data-conv2]");
  const price = () => {
    const raw = 50 * 400 ** (n.value / 100);
    const c = Math.round(raw / (raw < 1000 ? 10 : 100)) * (raw < 1000 ? 10 : 100);
    const done = Math.round((c * 5) / 6);
    $("[data-n]").textContent = c.toLocaleString("en-IN");
    $("[data-done]").textContent = done.toLocaleString("en-IN");
    $("[data-pass]").textContent = (c - done).toLocaleString("en-IN");
    $("[data-cost]").textContent = inr(Math.max(0, done - 200) * 4);
  };
  if (n) { on(n, "input", price); price(); }

  // A small reading of whatever you paste
  const paste = $("[data-paste]");
  if (paste) {
    const read = () => {
      const t = paste.value.trim();
      const words = t.match(/[\p{L}'’]+/gu) || [];
      const lines = t.split(/[.!?]+/).filter((s) => s.trim()).length || 1;
      const hello = t.match(/^(hi|hey|hello|dear|namaste)\b/i)?.[0];
      const bye = t.match(/(thanks|cheers|best|regards|love|warmly)[^a-z]*\S*\s*$/i)?.[1];
      const avg = Math.round(words.length / lines);
      const rows = words.length < 5 ? [["So far", "Write a little more"]] : [
        ["You open with", hello ? `"${hello}", every time` : "No greeting. Straight to it."],
        ["Sentences", `${avg} words on average. ${avg < 12 ? "Short and kind to phones." : avg < 20 ? "Easy to follow." : "We might trim these."}`],
        ["Feeling", /!/.test(t) ? `${(t.match(/!/g) || []).length} exclamation ${(t.match(/!/g) || []).length === 1 ? "mark" : "marks"}. You mean it.` : "Level. No exclamation marks."],
        ["You say sorry", /sorry|apolog/i.test(t) ? "Yes, and early" : "Not here"],
        ["You sign off with", bye ? `"${bye}"` : "Nothing in particular"],
      ];
      $("[data-reads]").replaceChildren(...rows.map(([a, b]) => { const d = document.createElement("div"); const dt = document.createElement("dt"); const dd = document.createElement("dd"); dt.textContent = a; dd.textContent = b; d.append(dt, dd); return d; }));
    };
    on(paste, "input", read);
    read();
    on($("[data-setup]"), "submit", (e) => { e.preventDefault(); e.target.querySelector("[role=status]").textContent = "It would be reading by now. This is a design concept, so nothing was sent or kept."; });
  }
  if (page === "home" && still) $("[data-dusk]").remove();
}

export function motion({ root, page, gsap, SplitText, signal }) {
  const all = (s) => [...root.querySelectorAll(s)];
  const h = root.querySelector("[data-in]");
  const split = SplitText.create(h, { type: "words", aria: "auto" });
  gsap.set(h, { visibility: "inherit" });
  gsap.from(split.words, { opacity: 0, y: 14, duration: 0.5, stagger: 0.09, ease: "power2.out" });

  if (page === "home") {
    // A slow dusk: four soft lights drifting on a tiny canvas, stretched over the hero
    const canvas = root.querySelector("[data-dusk]");
    const c = canvas.getContext("2d");
    const w = (canvas.width = 96), ht = (canvas.height = 54);
    const lights = [["#f2a03d", 0.02, 0.2, 0.62], ["#e0594a", 0.3, 0.85, 0.58], ["#8a3f8c", 0.58, 0.15, 0.5], ["#2146d8", 1, 0.5, 0.75]];
    let frame, seen = true;
    const draw = (t) => {
      c.fillStyle = "#a94a5c";
      c.fillRect(0, 0, w, ht);
      lights.forEach(([col, x, y, r], i) => {
        const X = (x + Math.sin(t / 5200 + i * 1.9) * 0.09) * w, Y = (y + Math.cos(t / 4300 + i * 2.3) * 0.2) * ht;
        const g = c.createRadialGradient(X, Y, 0, X, Y, r * w);
        g.addColorStop(0, col); g.addColorStop(1, `${col}00`);
        c.fillStyle = g;
        c.fillRect(0, 0, w, ht);
      });
      if (seen) frame = requestAnimationFrame(draw);
    };
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; cancelAnimationFrame(frame); if (seen) frame = requestAnimationFrame(draw); });
    watch.observe(canvas);

    gsap.from("[data-lap]", { y: 90, opacity: 0, duration: 1.2, delay: 0.3, ease: "power3.out", clearProps: "transform,opacity" });
    gsap.fromTo(".screen", { rotateX: -38, transformOrigin: "50% 100%" }, { rotateX: 0, duration: 1.4, delay: 0.5, ease: "power3.out" });

    // The laptop keeps answering
    const talks = [["Can I dim the Heron?", "Yes, that's the one lamp that does. Any E27 LED marked dimmable.", "Which bulb do I need"], ["are you open tomorrow", "We are! 11 to 7, Tuesday to Sunday.", "When are you open"], ["Hi, my lamp came today and the shade is cracked :(", "Oh no, I'm sorry. Send me one photo and a new one leaves tomorrow.", "Something arrived broken"]];
    const conv = root.querySelector("[data-conv]");
    let k = 0;
    const turn = gsap.timeline({ repeat: -1, delay: 5, repeatDelay: 3.4 });
    turn.to(conv, { opacity: 0, y: -14, duration: 0.35, onComplete: () => { const [a, b, s] = talks[k++ % 3]; const [p, q, r] = conv.children; p.textContent = a; q.textContent = b; r.lastChild.textContent = `From "${s}"`; } })
      .set(conv, { opacity: 1, y: 0 })
      .fromTo(conv.children, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.7, ease: "power2.out", immediateRender: false });

    const clock = root.querySelector("[data-clock]");
    const tick = { m: 23 * 60 + 40 };
    gsap.to(tick, { m: 27 * 60 + 7, ease: "none", onUpdate: () => { const m = Math.round(tick.m); clock.textContent = `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, "0")}`; }, scrollTrigger: { trigger: ".night", start: "top 95%", end: "center 55%", scrub: true } });
    signal.addEventListener("abort", () => { watch.disconnect(); cancelAnimationFrame(frame); });
  }
  all(".glass, .note, .joins li, .pagesd article, .bill, .safe li").forEach((g) => gsap.from(g, { opacity: 0, y: 30, duration: 0.8, ease: "power2.out", clearProps: "transform,opacity", scrollTrigger: { trigger: g, start: "top 94%" } }));
  all(".ask5 i").forEach((b) => gsap.from(b, { width: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: b, start: "top 90%" } }));
}
