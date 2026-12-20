export function controls({ root, signal }) {
  const menu = root.querySelector(".bw-menu");
  const close = () => menu.setAttribute("aria-expanded", "false");
  menu.addEventListener("click", () => {
    menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true"));
  }, { signal });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      close();
      menu.focus();
    }
  }, { signal });
  document.addEventListener("click", event => {
    if (!event.target.closest(".bw-head")) close();
  }, { signal });

  const plans = root.querySelector(".bw-plans");
  if (plans) {
    const inputs = [...plans.querySelectorAll("[data-price]")];
    const total = plans.querySelector("output");
    const update = () => {
      const sum = inputs.reduce((value, input) => value + Number(input.dataset.price) * Number(input.value), 0);
      total.textContent = inputs.every(input => input.validity.valid)
        ? "₹" + sum.toLocaleString("en-IN")
        : "Use 0–20 whole pets per plan";
    };
    plans.addEventListener("input", update, { signal });
    update();
  }

  const form = root.querySelector(".bw-book form");
  if (!form) return;
  const params = new URLSearchParams(location.search);
  for (const field of form.querySelectorAll("select")) {
    const index = Number(params.get(field.name));
    if (Number.isInteger(index) && field.options[index]) field.selectedIndex = index;
  }
  const date = form.elements.date;
  const now = new Date();
  now.setDate(now.getDate() + 1);
  date.min = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
  const review = root.querySelector(".bw-review");
  form.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(form);
    const day = new Date(date.value + "T12:00:00").toLocaleDateString("en-IN", { dateStyle: "full" });
    review.querySelector("p").textContent = data.get("petName").trim() + " (" + data.get("pet") + ") · " +
      data.get("service") + " · " + day + " at " + data.get("time");
    form.hidden = true;
    review.hidden = false;
    review.querySelector("h2").focus();
  }, { signal });
  review.querySelector("button").addEventListener("click", () => {
    review.hidden = true;
    form.hidden = false;
    form.elements.petName.focus();
  }, { signal });
}

export function motion({ root, gsap, ScrollTrigger, signal }) {
  const hero = root.querySelector(".bw-hero");
  if (hero) {
    const line = hero.querySelector("h1 path");
    const length = line.getTotalLength();
    gsap.timeline({ defaults: { ease: "power3.out", duration: 0.85 } })
      .from(".bw-main", { clipPath: "circle(10% at 50% 48%)", duration: 1.1 })
      .from(".bw-copy h1 span", { yPercent: 30, opacity: 0, stagger: 0.1 }, 0)
      .from(".bw-mini, .bw-badge", { scale: 0.4, rotate: -35, ease: "back.out(1.8)", stagger: 0.09 }, 0.32)
      .fromTo(line, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0 }, 0.45);
    gsap.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.45 } })
      .to(".bw-main img", { scale: 1.15, ease: "none" })
      .to(".bw-badge svg:first-child", { rotation: 130, ease: "none" }, 0)
      .to(".bw-mini", { yPercent: -35, rotate: 5, ease: "none" }, 0);
  }
  const media = gsap.matchMedia();
  media.add("(min-width: 50.01rem)", () => {
    const pictures = root.querySelectorAll(".bw-pictures figure");
    root.querySelectorAll(".bw-guide article").forEach((article, i) => {
      if (!i) return;
      gsap.fromTo(pictures[i], { clipPath: "inset(100% 0 0)" }, {
        clipPath: "inset(0% 0 0)", ease: "none",
        scrollTrigger: { trigger: article, start: "top 82%", end: "top 32%", scrub: 0.4 },
      });
    });
  });
  signal.addEventListener("abort", () => media.revert(), { once: true });
  root.querySelectorAll(".bw-grid figure, .bw-guide article figure, .bw-intro figure").forEach(frame => {
    gsap.fromTo(frame.querySelector("img"), { scale: 1.12, yPercent: -5 }, {
      scale: 1.12, yPercent: 5, ease: "none",
      scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: 0.5 },
    });
  });
  root.querySelectorAll(".bw-care details").forEach(panel => {
    panel.addEventListener("toggle", () => ScrollTrigger.refresh(), { signal });
  });
}
