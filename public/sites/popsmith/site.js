/* Popsmith. A printed collage: only the marquee runs by itself. Everything else moves because you touched it. */
const KEY = "popsmith-box";
const read = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || []; } catch { return []; } };
const save = (box) => { try { sessionStorage.setItem(KEY, JSON.stringify(box)); } catch { /* private window */ } };

export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const on = (el, type, fn, opt) => el?.addEventListener(type, fn, { signal, ...opt });
  const pops = JSON.parse($("[data-pops]").textContent);
  const name = (id) => pops.find((p) => p.id === id)?.name;
  let box = read();
  const badge = () => { $("[data-n]").textContent = box.length; };
  badge();

  // Stickers peel off and stay where you leave them
  for (const s of all("[data-peel]")) {
    let dx = 0, dy = 0, sx = 0, sy = 0;
    on(s, "pointerdown", (e) => { sx = e.clientX - dx; sy = e.clientY - dy; s.setPointerCapture(e.pointerId); s.classList.add("held"); });
    on(s, "pointermove", (e) => { if (!s.classList.contains("held")) return; dx = e.clientX - sx; dy = e.clientY - sy; s.style.translate = `${dx}px ${dy}px`; });
    for (const t of ["pointerup", "pointercancel"]) on(s, t, () => s.classList.remove("held"));
  }

  // Melting
  const heat = $("[data-heat]");
  const melt = () => {
    const t = +heat.value;
    const mins = Math.max(3, Math.round(27 - t * 0.58));
    $("[data-min]").textContent = mins;
    $("[data-deg]").textContent = `${t}°C`;
    $("[data-victim]").style.setProperty("--h", ((t - 18) / 27).toFixed(2));
    $("[data-advice]").textContent = t < 24 ? "No rush. You could read a chapter." : t < 30 ? "A short walk is fine. Keep it upright." : t < 36 ? "Walk and lick. Do not stop to take a photo." : t < 41 ? "Start at the bottom. The bottom goes first." : "Order two, and eat them both at once.";
  };
  if (heat) { on(heat, "input", melt); melt(); }

  // Flavours
  const said = $("[data-said]");
  let hush;
  for (const b of all("[data-turn]")) on(b, "click", () => {
    const open = b.closest("li").querySelector("[data-flip]").classList.toggle("on");
    b.setAttribute("aria-expanded", open);
    b.textContent = open ? "Turn back" : "What's in it";
  });
  for (const b of all("[data-f]")) on(b, "click", () => {
    all("[data-f]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    all("[data-tags]").forEach((li) => { li.hidden = b.dataset.f !== "All" && !li.dataset.tags.split(" ").includes(b.dataset.f); });
  });
  for (const b of all("[data-put]")) on(b, "click", () => {
    if (box.length >= 6) said.textContent = "The box is full. Six is the number.";
    else { box.push(b.dataset.put); save(box); badge(); said.textContent = `${name(b.dataset.put)} is in. ${6 - box.length || "No"} ${box.length === 5 ? "space" : "spaces"} left.`; }
    clearTimeout(hush);
    hush = setTimeout(() => { said.textContent = ""; }, 2600);
  });

  // The box
  if (page === "box") {
    const inr = (n) => `₹${n.toLocaleString("en-IN")}`;
    const draw = (fresh = -1) => {
      all("[data-slot]").forEach((slot, i) => {
        const id = box[i];
        if (slot.dataset.has !== (id || "") || i === fresh) slot.innerHTML = id ? `<img class="pop" src="/sites/popsmith/${id}.webp" alt="">` : "";
        slot.dataset.has = id || "";
        slot.classList.toggle("in", !!id);
        slot.setAttribute("aria-label", id ? `Take out ${name(id)}` : `Slot ${i + 1}, empty`);
      });
      $("[data-count]").textContent = box.length === 6 ? "That's six" : `${box.length} of 6`;
      $("[data-billn]").textContent = box.length ? `${box.length} ${box.length === 1 ? "pop" : "pops"} at ₹90` : "No pops yet";
      $("[data-billp]").textContent = inr(box.length * 90);
      $("[data-billd]").textContent = box.length === 6 ? "Free" : "₹60";
      $("[data-billt]").textContent = box.length ? inr(box.length * 90 + (box.length === 6 ? 0 : 60)) : "₹0";
      save(box); badge();
    };
    for (const b of all("[data-add]")) on(b, "click", () => { if (box.length < 6) { box.push(b.dataset.add); draw(box.length - 1); } });
    for (const b of all("[data-slot]")) on(b, "click", () => { if (box[b.dataset.slot]) { box.splice(b.dataset.slot, 1); draw(); } });
    on($("[data-luck]"), "click", () => { while (box.length < 6) box.push(pops[Math.floor(Math.random() * pops.length)].id); draw(); });
    on($("[data-empty]"), "click", () => { box = []; draw(); });
    on($("[data-pay]"), "click", () => {
      const form = $("[data-order]");
      const out = $("[data-paid]");
      if (!box.length) { out.textContent = "An empty box is just a box. Put a pop in it."; return; }
      if (!form.reportValidity()) return;
      out.textContent = `This is a design concept, so nothing was ordered. It would have arrived ${new FormData(form).get("when").toLowerCase()}.`;
    });
    draw();
  }

  for (const b of all("[data-strike]")) on(b, "click", () => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"));

  // The cart
  const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const day = (d) => {
    all("[data-day]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.day === d));
    $("[data-dayname]").textContent = d === new Date().getDay() ? `Today, ${names[d]}` : names[d];
    all("[data-days]").forEach((li) => { li.hidden = !li.dataset.days.split(" ").includes(String(d)); });
  };
  for (const b of all("[data-day]")) on(b, "click", () => day(+b.dataset.day));
  if (page === "find") day(new Date().getDay());
  on($("[data-borrow]"), "submit", (e) => { e.preventDefault(); e.target.querySelector("[role=status]").textContent = "Ding. This is a design concept, so nothing was sent."; });
}

export function motion({ root, page, gsap, signal }) {
  const all = (s) => [...root.querySelectorAll(s)];
  // The ribbons drift a little behind the words
  all(".rib").forEach((r) => gsap.fromTo(r, { yPercent: -3 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: r.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
  all(".stk").forEach((s, i) => gsap.from(s, { scale: 0, duration: 0.5, delay: page === "home" ? i * 0.07 : 0, ease: "back.out(2.2)", scrollTrigger: { trigger: s, start: "top 95%" } }));
  if (page === "home") {
    const star = root.querySelector("[data-star]");
    gsap.from(star, { yPercent: -140, rotation: -30, duration: 1, ease: "bounce.out" });
    gsap.from(".parade .pop", { yPercent: 70, duration: 0.8, stagger: 0.06, ease: "back.out(1.7)", clearProps: "transform", scrollTrigger: { trigger: ".parade", start: "top 82%" } });
    if (matchMedia("(pointer: fine)").matches) root.querySelector(".hero").addEventListener("pointermove", (e) => gsap.to(star, { x: (e.clientX / innerWidth - 0.5) * 34, rotation: (e.clientX / innerWidth - 0.5) * 12, duration: 0.8 }), { signal });
  }
  all(".steps .pop").forEach((p) => gsap.from(p, { yPercent: 60, rotation: 24, duration: 0.9, ease: "back.out(1.5)", scrollTrigger: { trigger: p.parentElement, start: "top 60%" } }));
}
