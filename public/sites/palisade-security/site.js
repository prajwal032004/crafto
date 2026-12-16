/* Palisade Security. Slow light, no bounce: one aeroplane, one violet cursor, one long night. */
export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const on = (el, type, fn) => el?.addEventListener(type, fn, { signal });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  all("[data-today]").forEach((e) => { e.textContent = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }); });

  // The footer signs off with the longitude where it is midnight right now
  const line = $("[data-earth]");
  const rule = document.createElement("i");
  line.replaceWith(rule);
  const midnight = () => {
    const d = new Date();
    const hours = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
    const lon = ((((-hours * 15) % 360) + 540) % 360) - 180;
    $("[data-midnight]").textContent = `Midnight is at ${Math.abs(lon).toFixed(3)}° ${lon < 0 ? "W" : "E"} and moving west`;
    rule.style.setProperty("--lon", `${((lon + 180) / 360) * 100}%`);
  };
  midnight();
  const tick = setInterval(midnight, 1000);
  signal.addEventListener("abort", () => clearInterval(tick));

  // One night, as a timeline
  const time = $("[data-time]");
  if (time) {
    const events = all("[data-at]");
    const spikes = [[254, 150, 5], [171, 40, 7], [96, 55, 6], [47, 70, 16], [340, 34, 9], [462, 46, 12]];
    const level = (m) => {
      const n = Math.sin(m * 12.9898) * 43758.5453;
      return 178 - (8 + (n - Math.floor(n)) * 16 + Math.max(0, 40 - m * 0.4) + spikes.reduce((s, [a, h, w]) => s + h * Math.exp(-(((m - a) / w) ** 2)), 0));
    };
    const path = (to) => Array.from({ length: to + 1 }, (_, m) => `${m ? "L" : "M"}${(m * 2.5).toFixed(1)} ${level(m).toFixed(1)}`).join("");
    $("[data-wave]").setAttribute("d", path(480));
    let seen = "";
    const show = (m) => {
      const t = Math.round(m);
      $("[data-clock]").textContent = `${String(Math.floor(22 + t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
      $("[data-run]").setAttribute("d", path(t));
      $("[data-head]").style.setProperty("--x", `${(m / 480) * 100}%`);
      const past = events.filter((e) => +e.dataset.at <= t);
      const key = String(past.length);
      if (key === seen) return;
      seen = key;
      events.forEach((e) => e.classList.toggle("later", +e.dataset.at > t));
      $("[data-seen]").textContent = past.length;
      $("[data-acted]").textContent = past.filter((e) => e.dataset.kind === "stop").length;
    };
    let playing = 0, last = 0, at = 0;
    const button = $("[data-play]");
    const stop = () => { cancelAnimationFrame(playing); playing = 0; button.textContent = at >= 480 ? "Play it again" : "Keep playing"; };
    const run = (now) => {
      at = Math.min(480, at + Math.min(100, now - last) * 0.012);
      last = now;
      time.value = at;
      show(at);
      if (at >= 480) stop();
      else playing = requestAnimationFrame(run);
    };
    on(button, "click", () => {
      if (playing) return stop();
      if (at >= 480) at = 0;
      if (still) { at = events.map((e) => +e.dataset.at).find((a) => a > at) ?? 480; time.value = at; show(at); button.textContent = "Next event"; return; }
      last = performance.now();
      button.textContent = "Pause";
      playing = requestAnimationFrame(run);
    });
    on(time, "input", () => { if (playing) stop(); at = +time.value; show(at); });
    signal.addEventListener("abort", () => cancelAnimationFrame(playing));
    show(0);
  }

  // Five questions
  const form = $("[data-check]");
  if (form) {
    const checks = JSON.parse($("[data-checks]").textContent);
    // For the question about leavers, "No" is the safe answer
    const safe = ["Yes", "Yes", "Yes", "No", "Yes"];
    on(form, "change", () => {
      const a = checks.map((_, i) => form.querySelector(`[name=q${i}]:checked`)?.value);
      const done = a.filter(Boolean).length;
      const open = checks.filter((_, i) => a[i] && a[i] !== safe[i]);
      a.forEach((v, i) => { const s = $(`[data-seg="${i}"]`); s.classList.toggle("shut", v === safe[i]); s.classList.toggle("open", !!v && v !== safe[i]); });
      $("[data-vt]").textContent = done < 5 ? `${done} of 5 answered` : open.length === 0 ? "All five are shut" : open.length < 3 ? `${open.length} left open` : `${open.length} open. Start at the top.`;
      $("[data-vp]").textContent = open.length ? "Here is what to do, with or without us." : done === 5 ? "You sleep well already. Check again in six months." : "So far, so good.";
      $("[data-vl]").replaceChildren(...open.map(([, t, d]) => { const li = document.createElement("li"); const b = document.createElement("b"); b.textContent = t; li.append(b, d); return li; }));
    });
  }

  const people = $("[data-people]");
  const fit = () => {
    const n = +people.value;
    $("[data-ppl]").textContent = n;
    const plans = all("[data-plan]");
    const best = plans.find((p) => n <= +p.dataset.plan);
    plans.forEach((p) => p.classList.toggle("fit", p === best));
  };
  if (people) { on(people, "input", fit); fit(); }

  const talk = $("[data-talk]");
  if (talk) {
    const plan = new URLSearchParams(location.search).get("plan");
    if ([...talk.plan.options].some((o) => o.value === plan)) talk.plan.value = plan;
    on(talk, "submit", (e) => { e.preventDefault(); talk.querySelector("[role=status]").textContent = "The desk would call you within the hour. This is a design concept, so nothing was sent."; });
  }
}

export function motion({ root, page, gsap, SplitText }) {
  const all = (s) => [...root.querySelectorAll(s)];
  all("[data-in]").forEach((h, i) => gsap.fromTo(h, { autoAlpha: 0, filter: "blur(14px)", y: 18 }, { autoAlpha: 1, filter: "blur(0px)", y: 0, duration: 1.5, delay: i * 0.25, ease: "power3.out", clearProps: "filter,transform" }));
  if (page === "home") {
    gsap.from("[data-pass]", { opacity: 0, x: 60, duration: 1.6, delay: 0.5, ease: "power3.out", clearProps: "transform,opacity" });
    gsap.to("[data-plane]", { x: () => innerWidth + 400, y: () => -innerWidth * 0.16, duration: 26, ease: "none", repeat: -1, repeatDelay: 9, delay: 1 });
    gsap.fromTo(".hero > img", { yPercent: -10 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.fromTo(".route .go", { attr: { cx: 2 } }, { attr: { cx: 118 }, duration: 8, ease: "none", repeat: -1 });
    gsap.fromTo("[data-flight]", { "--p": 0 }, { "--p": 1, ease: "none", scrollTrigger: { trigger: "[data-flight]", start: "top 85%", end: "top 35%", scrub: true } });
    gsap.from(".flight li", { opacity: 0, duration: 1.2, stagger: 0.22, scrollTrigger: { trigger: "[data-flight]", start: "top 75%" } });
  }
  // Stamped letters arrive in order, like a departures board
  all(".stamp").forEach((s) => {
    const split = SplitText.create(s, { type: "words,chars", aria: "auto" });
    gsap.from(split.chars, { opacity: 0, duration: 0.02, stagger: 0.055, ease: "none", scrollTrigger: { trigger: s, start: "top 85%" } });
  });
  all(".rows li, .door dl div").forEach((r) => gsap.from(r, { opacity: 0, y: 24, duration: 1, ease: "power3.out", scrollTrigger: { trigger: r, start: "top 92%" } }));
}
