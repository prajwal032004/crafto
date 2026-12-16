/* Maison Noor. Everything takes a long breath: slow pans, soft focus, one thread drawn down the page. */
const inr = (n) => `₹${n.toLocaleString("en-IN")}`;
const store = "noor-bag";
const read = () => {
  try {
    return JSON.parse(sessionStorage.getItem(store)) || [];
  } catch {
    return [];
  }
};

export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const on = (el, type, fn) => el?.addEventListener(type, fn, { signal });
  const pieces = JSON.parse($("[data-pieces]").textContent);

  let bag = read();
  const count = () => ($("[data-bagn]").textContent = bag.reduce((n, l) => n + l.n, 0));
  const save = () => {
    sessionStorage.setItem(store, JSON.stringify(bag));
    count();
  };
  count();

  on($("[data-letter]"), "submit", (e) => {
    e.preventDefault();
    e.target.querySelector("[role=status]").textContent = "Thank you. This is a concept website, so nothing was sent.";
  });

  if (page === "home") {
    const cloth = $("[data-loupe]");
    const glass = $("[data-glass]");
    const zoom = 2.6;
    on(cloth, "pointermove", (e) => {
      const b = cloth.getBoundingClientRect();
      const x = e.clientX - b.left;
      const y = e.clientY - b.top;
      const r = glass.offsetWidth / 2;
      // Match how the photograph is cropped, so the glass shows exactly what is under it
      const scale = Math.max(b.width / 1024, b.height / 640);
      const ox = (1024 * scale - b.width) / 2;
      const oy = (640 * scale - b.height) / 2;
      cloth.classList.add("on");
      glass.style.transform = `translate(${x - r}px, ${y - r}px)`;
      glass.style.backgroundSize = `${1024 * scale * zoom}px auto`;
      glass.style.backgroundPosition = `${r - (x + ox) * zoom}px ${r - (y + oy) * zoom}px`;
    });
    on(cloth, "pointerleave", () => cloth.classList.remove("on"));
  }

  if (page === "shop") {
    const grid = $("[data-grid]");
    const first = all("[data-grid] .piece");
    let kind = "All";
    const draw = () => {
      const order = $("[data-order]").value;
      const list = [...first];
      if (order) list.sort((a, b) => (a.dataset.price - b.dataset.price) * (order === "up" ? 1 : -1));
      grid.append(...list);
      let n = 0;
      list.forEach((p) => {
        p.hidden = kind !== "All" && p.dataset.kind !== kind;
        n += !p.hidden;
      });
      grid.classList.toggle("plain", kind !== "All");
      $("[data-found]").textContent = `${n} piece${n === 1 ? "" : "s"}`;
    };
    all("[data-filter]").forEach((b) => on(b, "click", () => {
      kind = b.dataset.filter;
      all("[data-filter]").forEach((o) => o.setAttribute("aria-pressed", o === b));
      draw();
    }));
    on($("[data-order]"), "change", draw);
  }

  if (page === "piece") {
    const asked = new URLSearchParams(location.search).get("p");
    const at = Math.max(0, pieces.findIndex((p) => p.id === asked));
    all("[data-piece]").forEach((a, i) => (a.hidden = i !== at));
    // Three neighbours, never the piece itself
    all("[data-also] .piece").forEach((a, i) => (a.hidden = ![2, 3, 5, 6].map((d) => (at + d) % 8).includes(i)));
    all("[data-add]").forEach((f) => on(f, "submit", (e) => {
      e.preventDefault();
      const id = f.dataset.add;
      const size = f.querySelector(":checked").value;
      const line = bag.find((l) => l.id === id && l.size === size);
      if (line) line.n += 1;
      else bag.push({ id, size, n: 1 });
      save();
      const a = Object.assign(document.createElement("a"), { href: $(".bagl").getAttribute("href"), textContent: "Open your bag" });
      f.querySelector("[role=status]").replaceChildren("It is in. ", a);
    }));
  }

  if (page === "care") {
    all("[data-fix]").forEach((b) => on(b, "click", () => {
      all("[data-fix]").forEach((o) => o.setAttribute("aria-pressed", o === b));
      all("[data-answer]").forEach((a) => (a.hidden = a.dataset.answer !== b.dataset.fix));
    }));
  }

  if (page === "bag") {
    const form = $("[data-pay]");
    const draw = () => {
      const box = $("[data-lines]");
      form.hidden = !bag.length;
      if (!bag.length) {
        box.innerHTML = `<p>Your bag is empty. <a href="/templates/maison-noor/shop/">See the eight pieces</a></p>`;
        return;
      }
      box.replaceChildren(...bag.map((l, i) => {
        const p = pieces.find((x) => x.id === l.id);
        const row = document.createElement("div");
        row.className = "line";
        row.innerHTML = `<img src="/sites/maison-noor/${p.img}.webp" alt="" width="900" height="1080"><div><b>${p.name}</b><p></p><div class="qty"><button type="button" aria-label="One ${p.name} fewer">−</button><span>${l.n}</span><button type="button" aria-label="One ${p.name} more">+</button></div></div><span>${inr(p.price * l.n)}</span>`;
        row.querySelector("p").textContent = l.size;
        row.querySelectorAll("button").forEach((b, k) => b.addEventListener("click", () => {
          l.n += k ? 1 : -1;
          if (!l.n) bag.splice(i, 1);
          save();
          draw();
        }, { signal }));
        return row;
      }));
      const sub = bag.reduce((n, l) => n + l.n * pieces.find((x) => x.id === l.id).price, 0);
      const ship = sub >= 10000 ? 0 : 250;
      $("[data-sub]").textContent = inr(sub);
      $("[data-ship]").textContent = ship ? inr(ship) : "Free";
      $("[data-total]").textContent = inr(sub + ship);
    };
    bag = bag.filter((l) => pieces.some((p) => p.id === l.id));
    draw();
    on(form, "submit", (e) => {
      e.preventDefault();
      form.querySelector("[role=status]").textContent = "Thank you. This is a concept website, so no order was placed and nothing was charged.";
    });
  }
}

export function motion({ root, page, gsap, ScrollTrigger, SplitText }) {
  const all = gsap.utils.selector(root);

  all("h1[data-in]").forEach((h) => {
    const s = SplitText.create(h, { type: "words,chars" });
    gsap.from(s.chars, { opacity: 0, filter: "blur(14px)", x: 18, duration: 1.8, stagger: 0.045, ease: "power2.out", onComplete: () => s.revert() });
  });
  gsap.from(all("[data-in]:not(h1)"), { opacity: 0, filter: "blur(8px)", duration: 1.8, delay: 0.8, ease: "power2.out", clearProps: "all" });

  all("[data-slow]").forEach((f) => {
    const img = f.querySelector("img");
    gsap.fromTo(img, { yPercent: 0 }, { yPercent: -10.5, ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: 1.2 } });
    gsap.from(f, { opacity: 0, duration: 2.2, ease: "power1.inOut", scrollTrigger: { trigger: f, start: "top 92%" } });
  });
  all(".pairing .piece, .shop .piece, .thread article").forEach((p) => {
    gsap.from(p, { opacity: 0, y: 70, duration: 1.8, ease: "power3.out", clearProps: "opacity,transform", scrollTrigger: { trigger: p, start: "top 90%" } });
  });
  all(".aside").forEach((p) => {
    const s = SplitText.create(p, { type: "words" });
    gsap.from(s.words, { opacity: 0, filter: "blur(8px)", stagger: 0.12, scrollTrigger: { trigger: p, start: "top 78%", end: "top 40%", scrub: 1 } });
  });
  if (page === "atelier") {
    const t = all("[data-thread]")[0];
    t.setAttribute("pathLength", "1");
    gsap.fromTo(t, { strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: t.closest("section"), start: "top 60%", end: "bottom 70%", scrub: 1 } });
  }
  ScrollTrigger.refresh();
}
