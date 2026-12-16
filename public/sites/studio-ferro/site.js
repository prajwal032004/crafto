/* Studio Ferro. Movement is drawn and cut: lines plot themselves, pictures open in steps, nothing floats. */
export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const on = (el, type, fn) => el?.addEventListener(type, fn, { signal });

  if (page === "projects") {
    const body = $("tbody");
    all("[data-kind]").forEach((b) => on(b, "click", () => {
      all("[data-kind]").forEach((o) => o.setAttribute("aria-pressed", o === b));
      all("tbody tr").forEach((r) => (r.hidden = b.dataset.kind !== "All" && r.dataset.kindOf !== b.dataset.kind));
    }));
    all("[data-sort]").forEach((b) => on(b, "click", () => {
      const th = b.closest("th");
      const up = th.getAttribute("aria-sort") !== "ascending";
      all("thead th").forEach((t) => t.removeAttribute("aria-sort"));
      th.setAttribute("aria-sort", up ? "ascending" : "descending");
      const value = (row) => row.querySelector(`[data-k="${b.dataset.sort}"]`).textContent.trim().replace(/,/g, "");
      body.append(...all("tbody tr").sort((x, y) => value(x).localeCompare(value(y), "en", { numeric: true }) * (up ? 1 : -1)));
    }));
    const show = (row) => {
      all("tbody tr").forEach((r) => r.classList.toggle("on", r === row));
      all("[data-view]").forEach((i) => i.classList.toggle("on", i.dataset.view === row.dataset.img));
    };
    ["pointerover", "focusin"].forEach((t) => on(body, t, (e) => {
      const row = e.target.closest("tr");
      if (row) show(row);
    }));
  }

  if (page === "gate-house") {
    const pick = (g) => {
      all("[data-room]").forEach((r) => {
        r.classList.toggle("on", r === g);
        r.setAttribute("aria-pressed", r === g);
      });
      all("[data-note]").forEach((n) => (n.hidden = n.dataset.note !== g.dataset.room));
    };
    all("[data-room]").forEach((g) => {
      on(g, "click", () => pick(g));
      on(g, "keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        pick(g);
      });
    });
  }

  on($("[data-brief]"), "submit", (e) => {
    e.preventDefault();
    e.target.querySelector("[role=status]").textContent = `Thank you. This is a concept website, so nothing was sent. A real studio would now be looking up ${e.target.place.value} on a map.`;
  });
}

export function motion({ root, page, gsap, SplitText }) {
  const all = gsap.utils.selector(root);

  all(".sf-sheet h1:not(.sf-sr)").forEach((h) => {
    const s = SplitText.create(h, { type: "lines", mask: "lines" });
    gsap.from(s.lines, { yPercent: 105, duration: 0.7, stagger: 0.09, ease: "power4.inOut", onComplete: () => s.revert() });
  });
  all("[data-wipe]").forEach((f, i) => {
    gsap.from(f.querySelector("img"), {
      clipPath: i % 2 ? "inset(0 100% 0 0)" : "inset(100% 0 0 0)", duration: 0.9, ease: "steps(14)",
      scrollTrigger: { trigger: f, start: "top 82%" },
    });
  });

  if (page === "home") {
    const media = gsap.matchMedia();
    media.add("(min-width: 60rem)", () => {
      const strip = all("[data-strip]")[0];
      const box = strip.parentElement;
      const go = () => strip.scrollWidth - box.clientWidth;
      const slide = gsap.to(strip, { x: () => -go(), ease: "none", scrollTrigger: { trigger: box, pin: true, start: "top top+=54", end: () => `+=${go()}`, scrub: true, invalidateOnRefresh: true } });
      all(".strip .w3 img").forEach((i) => gsap.from(i, { clipPath: "inset(100% 0 0 0)", ease: "none", scrollTrigger: { trigger: i, containerAnimation: slide, start: "left 95%", end: "left 45%", scrub: true } }));
      all("[data-cut]").forEach((p) => {
        const s = SplitText.create(p, { type: "lines", mask: "lines" });
        gsap.from(s.lines, { yPercent: 100, duration: 0.6, stagger: 0.07, ease: "power4.out", scrollTrigger: { trigger: p, containerAnimation: slide, start: "left 80%" } });
      });
    });
    gsap.from(all(".strip figure:first-child img"), { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "steps(16)" });
    gsap.from(all(".sf-now i"), { scaleX: 0, duration: 1.2, stagger: 0.15, ease: "power3.inOut", scrollTrigger: { trigger: all(".sf-now")[0], start: "top 75%" } });
  }
  if (page === "projects") gsap.from(all("tbody tr"), { clipPath: "inset(0 100% 0 0)", duration: 0.5, stagger: 0.05, ease: "steps(10)", clearProps: "all" });
  if (page === "gate-house") {
    const lines = all("[data-line]");
    lines.forEach((l) => l.setAttribute("pathLength", "1"));
    gsap.fromTo(lines, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.3, ease: "none", scrollTrigger: { trigger: all(".plan")[0], start: "top 75%", end: "top 15%", scrub: 0.4 } });
  }
  if (page === "studio") {
    gsap.from(all(".sf-way li"), { yPercent: 30, opacity: 0, duration: 0.6, stagger: 0.08, ease: "power4.out", scrollTrigger: { trigger: all(".sf-way ol")[0], start: "top 80%" } });
  }
}
