const path = "/sites/aster-residences/";
export function controls({ root, signal }) {
  const $ = s => root.querySelector(s);
  const menu = $(".as-menu");
  menu.addEventListener("click", () => menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true")), { signal });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") menu.setAttribute("aria-expanded", "false");
  }, { signal });
  const box = $("[data-scene]");
  if (!box) return;
  const loading = $(".as-loading");
  const data = fetch(path + "house.json", { signal }).then(r => r.json());
  const plan = $("[data-site]");
  const room = $("[data-room]");
  const floorButtons = root.querySelectorAll("[data-floor]");
  let api;
  const applyRoom = () => {
    if (room.selectedIndex < 8) $(".as-cover").src = path + ["living","mezzanine","outside","primary","twin","guest","kitchen","hall"][room.selectedIndex] + ".webp";
    api?.jump(room.selectedIndex);
  };
  if (room) {
    const i = Number(new URLSearchParams(location.search).get("view"));
    if (Number.isInteger(i) && room.options[i]) room.selectedIndex = i;
    room.addEventListener("change", applyRoom, { signal });
    applyRoom();
  }
  floorButtons.forEach(btn => btn.addEventListener("click", () => {
    floorButtons.forEach(other => other.setAttribute("aria-pressed", String(other === btn)));
    root.querySelectorAll("[data-areas]").forEach(dl => dl.hidden = dl.dataset.areas !== btn.dataset.floor);
    $(".as-cover").src = path + (+btn.dataset.floor ? "upper" : "plan") + ".webp";
    api?.floor(+btn.dataset.floor);
  }, { signal }));
  if (plan) data.then(house => {
    const points = house.rooms.flatMap(r => r.points);
    const bounds = [0,1].map(i => {
      const axis = points.map(p => p[i]);
      return Math.max(...axis) - Math.min(...axis);
    });
    function update() {
      const result = plan.querySelector("output");
      if (!plan.checkValidity()) {
        result.textContent = "Use dimensions from 5 to 100 m and an offset from 0 to 15 m.";
        return;
      }
      const [w,d,m,a] = [...new FormData(plan).values()].map(Number);
      const [x,z] = a % 180 ? [...bounds].reverse() : bounds;
      const fits = x + 2*m <= w && z + 2*m <= d;
      result.textContent = (fits ? "Fits" : "Too small") + " · " + (w*d).toFixed(1) + " m² plot. Minimum with offset " +
        (Math.ceil((x+2*m)*100)/100) + " × " + (Math.ceil((z+2*m)*100)/100) + " m.";
      api?.plot(w,d,m,a,fits);
    }
    plan.addEventListener("input", update, { signal });
    plan.addEventListener("reset", () => queueMicrotask(update), { signal });
    update();
  }).catch(() => { if (!signal.aborted) plan.querySelector("output").textContent = "Plan unavailable"; });
  Promise.all([data, import("./world.js")]).then(async ([house, { create }]) => {
    if (signal.aborted) return;
    api = await create(root, box, house, signal);
    if (!api || signal.aborted) throw new Error("WebGL unavailable");
    if (plan) plan.dispatchEvent(new Event("input"));
    if (room) applyRoom();
    for (const btn of floorButtons) if (btn.getAttribute("aria-pressed") === "true") api.floor(+btn.dataset.floor);
  }).catch(error => {
    if (signal.aborted) return;
    console.warn(error);
    box.dataset.three = "none";
    loading.textContent = "Still view · 3D unavailable";
    root.querySelectorAll(".as-orbit, .as-pad, .as-aim, [data-lock], .as-help").forEach(el => el.hidden = true);
  });
}

export function motion({ root, gsap }) {
  const intro = root.querySelectorAll(".as-caption > *, .as-title > *");
  if (intro.length) gsap.from(intro, {
    y: 24, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out", clearProps: "all",
  });
  root.querySelectorAll(".as-shot figure").forEach(frame => {
    gsap.from(frame, { clipPath: "inset(12% 5% 0%)", ease: "none",
      scrollTrigger: { trigger: frame, start: "top 95%", end: "top 45%", scrub: .45 } });
  });
}
