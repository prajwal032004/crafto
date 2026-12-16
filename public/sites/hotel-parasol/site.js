/* Hotel Parasol. Things here open, sway and drift. Nothing snaps. */
const inr = (n) => `₹${n.toLocaleString("en-IN")}`;

export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const on = (el, type, fn) => el?.addEventListener(type, fn, { signal });

  const video = $("video");
  if (video) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.pause();
    else video.play().catch(() => {});
  }

  if (page === "rooms") {
    const tabs = all("[data-key]");
    const pick = (tab, focus) => {
      tabs.forEach((t) => {
        t.setAttribute("aria-selected", t === tab);
        t.tabIndex = t === tab ? 0 : -1;
        $(`#${t.getAttribute("aria-controls")}`).hidden = t !== tab;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      on(t, "click", () => pick(t));
      on(t, "keydown", (e) => {
        const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!by) return;
        e.stopPropagation();
        pick(tabs[(i + by + tabs.length) % tabs.length], true);
      });
    });
  }

  if (page === "around") {
    const pick = (g) => {
      all("[data-pin]").forEach((p) => {
        p.classList.toggle("on", p === g);
        p.setAttribute("aria-pressed", p === g);
      });
      all("[data-tell]").forEach((t) => (t.hidden = t.dataset.tell !== g.dataset.pin));
    };
    all("[data-pin]").forEach((g) => {
      on(g, "click", () => pick(g));
      on(g, "keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        pick(g);
      });
    });
  }

  if (page === "book") {
    const form = $("[data-stay]");
    const today = new Date(new Date().setHours(0, 0, 0, 0));
    let month = new Date(today.getFullYear(), today.getMonth(), 1);
    let from = null;
    let to = null;
    const asked = new URLSearchParams(location.search).get("room");
    const wanted = asked && form.querySelector(`[data-id="${CSS.escape(asked)}"]`);
    if (wanted) wanted.checked = true;

    const nights = () => (from && to ? Math.round((to - from) / 864e5) : 0);
    const sum = () => {
      const n = nights();
      const room = form.querySelector("[name=room]:checked");
      $("[data-nights]").textContent = n ? `${n} night${n > 1 ? "s" : ""}, ${room.dataset.name}` : "No dates yet";
      $("[data-sum]").textContent = inr(n ? n * +room.value + (form.car.checked ? 1800 : 0) : 0);
    };
    const draw = () => {
      $("[data-title]").textContent = month.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
      const blank = (month.getDay() + 6) % 7;
      const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
      $("[data-days]").replaceChildren(
        ...Array.from({ length: blank }, () => document.createElement("span")),
        ...Array.from({ length: count }, (_, i) => {
          const date = new Date(month.getFullYear(), month.getMonth(), i + 1);
          const b = Object.assign(document.createElement("button"), { type: "button", textContent: i + 1 });
          b.setAttribute("aria-label", date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }));
          // Closed in July for the rain
          b.disabled = date < today || month.getMonth() === 6;
          if (from && to && date > from && date < to) b.className = "in";
          if (+date === +from || +date === +to) b.className = "end";
          b.addEventListener("click", () => {
            if (!from || to || date <= from) [from, to] = [date, null];
            else to = date;
            $("[data-hint]").textContent = to ? "Lovely choice." : "Now the day you leave.";
            draw();
            $("[data-days]").querySelectorAll("button")[i].focus();
          }, { signal });
          return b;
        }));
      $('[data-month="-1"]').disabled = month <= today;
      if (month.getMonth() === 6) $("[data-hint]").textContent = "We are closed in July. The rain has the beach.";
      sum();
    };
    all("[data-month]").forEach((b) => on(b, "click", () => {
      month = new Date(month.getFullYear(), month.getMonth() + +b.dataset.month, 1);
      draw();
    }));
    on(form, "change", sum);
    on(form, "submit", (e) => {
      e.preventDefault();
      form.querySelector("[role=status]").textContent = nights()
        ? "Your towel is as good as on the chair. This is a concept website, so nothing was sent."
        : "Choose the days you arrive and leave first.";
    });
    draw();
  }
}

export function motion({ root, page, gsap, ScrollTrigger, SplitText }) {
  const all = gsap.utils.selector(root);

  all("h1").forEach((h) => {
    const s = SplitText.create(h, { type: "words" });
    gsap.from(s.words, { yPercent: 70, rotation: -8, opacity: 0, transformOrigin: "0 100%", duration: 1.2, stagger: 0.12, delay: page === "home" ? 0.7 : 0.1, ease: "elastic.out(1, 0.75)", onComplete: () => s.revert() });
  });
  gsap.from(all("[data-in]:not(h1)"), { y: 30, opacity: 0, duration: 1.1, delay: 0.5, stagger: 0.15, ease: "sine.out", clearProps: "all" });
  gsap.from(all(".hp-nav nav a"), { yPercent: -100, duration: 0.9, stagger: 0.08, ease: "bounce.out" });

  if (page === "home") {
    // The parasol opens panel by panel, then turns as the page scrolls away
    const shade = all("[data-shade] svg")[0];
    gsap.from(shade.querySelectorAll("path"), { scale: 0, rotation: -60, svgOrigin: "200 200", duration: 1.5, stagger: 0.05, ease: "back.out(1.3)" });
    gsap.to(shade, { rotation: 10, duration: 7, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.to(all("[data-shade]"), { xPercent: 18, yPercent: 35, rotation: 70, ease: "none", scrollTrigger: { trigger: all(".hp-hero")[0], start: "top top", end: "bottom top", scrub: 0.8 } });
    gsap.from(all(".peg"), { rotation: -16, transformOrigin: "50% 0", ease: "elastic.out(1, 0.4)", duration: 2.4, scrollTrigger: { trigger: all(".peg")[0], start: "top 80%" } });
    gsap.from(all(".card"), { y: 160, rotation: 22, opacity: 0, duration: 1.2, stagger: 0.16, ease: "back.out(1.2)", clearProps: "transform,opacity", scrollTrigger: { trigger: all(".cards")[0], start: "top 70%" } });
    gsap.from(all(".months i"), { scaleY: 0, duration: 1.2, stagger: 0.06, ease: "elastic.out(1, 0.8)", scrollTrigger: { trigger: all(".months")[0], start: "top 80%" } });
  }
  if (page === "eat") {
    // The sky behind the menu follows the hour
    const sky = all("[data-sky]")[0];
    const tones = { "7AM": "#ffe27a", "1PM": "#9fdcf0", "5PM": "#ffb08a", "8PM": "#2b2a63" };
    all("[data-hour]").forEach((a) => {
      const set = () => {
        gsap.to(sky, { "--sky": tones[a.dataset.hour], duration: 1.1, overwrite: "auto" });
        sky.toggleAttribute("data-dark", a.dataset.hour === "8PM");
      };
      ScrollTrigger.create({ trigger: a, start: "top 55%", end: "bottom 55%", onEnter: set, onEnterBack: set });
      gsap.from(a.querySelector("img"), { rotation: 40, scale: 0.7, ease: "none", scrollTrigger: { trigger: a, start: "top bottom", end: "center center", scrub: 1 } });
    });
  }
  if (page === "around") {
    gsap.from(all(".pin"), { scale: 0, transformOrigin: "50% 50%", duration: 0.9, stagger: 0.12, delay: 0.6, ease: "elastic.out(1, 0.6)" });
    gsap.to(all(".waves path"), { x: 18, duration: 2.4, repeat: -1, yoyo: true, ease: "sine.inOut", stagger: { each: 0.15, from: "random" } });
  }
}
