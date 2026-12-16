/* Saffron Table. The motion language is turning: plates, the clock, the menu that opens like a lid. */
const rupees = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const on = (el, type, fn) => el?.addEventListener(type, fn, { signal });

  on($("[data-menu]"), "click", (e) => {
    const open = $(".st-nav").classList.toggle("on");
    e.currentTarget.setAttribute("aria-expanded", open);
    e.currentTarget.textContent = open ? "Close" : "Menu";
  });

  if (page === "home") {
    const turn = $("[data-turn]");
    const portrait = window.matchMedia("(max-width: 60rem) and (orientation: portrait)");
    let at = 0;
    const serve = (next) => {
      at = next;
      const i = ((at % 6) + 6) % 6;
      turn.style.setProperty("--a", `${-at * 60 + (portrait.matches ? 90 : 0)}deg`);
      all("[data-dish]").forEach((d, n) => d.setAttribute("aria-pressed", n === i));
      all("[data-serve]").forEach((d, n) => (d.hidden = n !== i));
    };
    serve(0);
    on(portrait, "change", () => serve(at));
    // The wheel only glides once it has been placed
    requestAnimationFrame(() => {
      turn.style.transition = "--a 1.1s cubic-bezier(.5,0,.1,1)";
    });
    all("[data-step]").forEach((b) => on(b, "click", () => serve(at + +b.dataset.step)));
    all("[data-dish]").forEach((b) =>
      on(b, "click", () => {
        let by = (+b.dataset.dish - at) % 6;
        if (by > 3) by -= 6;
        if (by < -3) by += 6;
        serve(at + by);
      }));
    let x = null;
    on(turn, "pointerdown", (e) => (x = e.clientX));
    on(window, "pointerup", (e) => {
      if (x !== null && Math.abs(e.clientX - x) > 40) serve(at + (e.clientX < x ? 1 : -1));
      x = null;
    });
  }

  if (page === "menu") {
    let people = 2;
    const picked = new Map();
    const draw = () => {
      const sum = [...picked.values()].reduce((a, b) => a + b, 0);
      const list = $("[data-tab]");
      list.replaceChildren(...[...picked].map(([name, price]) => {
        const li = document.createElement("li");
        li.append(Object.assign(document.createElement("span"), { textContent: name }), rupees(price));
        return li;
      }));
      $("[data-n]").textContent = people;
      $("[data-each]").textContent = rupees(sum / people);
      const each = picked.size / people;
      $("[data-verdict]").textContent = !picked.size ? "Nothing yet. Start with your hands."
        : each < 1.5 ? "A light supper. You have room for more."
        : each < 2.8 ? "That is a very good table."
        : "Brave. We will bring boxes.";
    };
    all("[data-order]").forEach((b) => on(b, "click", () => {
      const { order, price } = b.dataset;
      if (!picked.delete(order)) picked.set(order, +price);
      b.setAttribute("aria-pressed", picked.has(order));
      draw();
    }));
    all("[data-people]").forEach((b) => on(b, "click", () => {
      people = Math.min(12, Math.max(1, people + +b.dataset.people));
      draw();
    }));
    all("[data-sift]").forEach((b) => on(b, "click", () => {
      all("[data-sift]").forEach((o) => o.setAttribute("aria-pressed", o === b));
      const want = b.dataset.sift;
      all("[data-tags]").forEach((li) => {
        const tags = li.dataset.tags;
        li.hidden = want === "veg" ? !tags.includes("veg") : want === "mild" ? tags.includes("hot") : false;
      });
    }));
  }

  if (page === "kitchen") {
    const words = [
      "Curd rice. No shame in it, half the kitchen eats it at midnight.",
      "Kashmiri. All colour, hardly any burn.",
      "Byadgi. Warm, red, friendly. This is where most tables sit.",
      "Guntur. You will go quiet for a minute, then order another beer.",
      "Bhut jolokia. We bring the curd out with the dish, not after it.",
    ];
    on($("[data-heat]"), "input", (e) => ($("[data-heatword]").textContent = words[e.target.value]));
  }

  if (page === "private") {
    const form = $("[data-quote]");
    const sum = () => {
      const g = +form.g.value;
      let total = g * +form.food.value;
      form.querySelectorAll("[name=x]:checked").forEach((x) => (total += +x.value * ("per" in x.dataset ? g : 1)));
      $("[data-g]").textContent = g;
      $("[data-total]").textContent = rupees(total);
      $("[data-split]").textContent = `${rupees(total / g)} each, before taxes`;
    };
    on(form, "input", sum);
    sum();
    on(form, "submit", (e) => {
      e.preventDefault();
      form.querySelector("[role=status]").textContent = "Lovely. This is a concept website, so nothing was sent, but this is where we would call you back within the day.";
    });
  }

  if (page === "reserve") {
    const form = $("[data-book]");
    const option = (name, value, label, extra = "") => `<label><input type="radio" name="${name}" value="${value}" ${extra}><span>${label}</span></label>`;
    const days = Array.from({ length: 9 }, (_, i) => new Date(Date.now() + i * 864e5));
    const firstOpen = days.findIndex((d) => d.getDay() !== 1);
    $("[data-nights]").innerHTML = days.map((d, i) => option("night", d.toDateString(),
      `${d.toLocaleDateString("en-IN", { weekday: "short" })}<br>${d.getDate()}`, d.getDay() === 1 ? "disabled" : i === firstOpen ? "checked" : "")).join("");
    const times = () => {
      const late = [0, 5, 6].includes(new Date(form.night.value).getDay());
      const slots = ["7.00 PM", "7.45 PM", "8.30 PM", "9.15 PM", "10.00 PM", "10.45 PM", ...(late ? ["11.30 PM", "12.15 AM"] : [])];
      // The busiest hour is already taken for bigger groups
      $("[data-times]").innerHTML = slots.map((t, i) => option("time", t, t, +form.seats.value > 4 && i === 2 ? "disabled" : i === 3 ? "checked" : "")).join("");
    };
    times();
    on(form, "change", (e) => /night|seats/.test(e.target.name) && times());
    on(form, "submit", (e) => {
      e.preventDefault();
      const put = (k, v) => ($(`[data-tk="${k}"]`).textContent = v);
      put("seats", form.seats.value);
      put("when", `${new Date(form.night.value).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}, ${form.time.value}`);
      put("name", `under ${form.name.value}`);
      form.hidden = true;
      form.style.display = "none";
      $("[data-ticket]").hidden = false;
      $("[data-ticket]").focus();
    });
    on($("[data-again]"), "click", () => {
      form.hidden = false;
      form.style.display = "";
      $("[data-ticket]").hidden = true;
    });
  }
}

export function motion({ root, page, gsap, ScrollTrigger, SplitText }) {
  const all = gsap.utils.selector(root);
  const ease = "power3.out";

  all(".st-h1").forEach((h) => {
    const s = SplitText.create(h, { type: "words,chars" });
    gsap.from(s.chars, { rotation: 55, yPercent: 90, opacity: 0, transformOrigin: "0 100%", duration: 0.9, stagger: 0.028, ease: "back.out(1.6)", onComplete: () => s.revert() });
  });
  gsap.from(all("[data-in]:not(.st-h1)"), { y: 40, opacity: 0, duration: 1, delay: 0.35, stagger: 0.12, ease, clearProps: "all" });

  if (page === "home") {
    gsap.from(all(".turn"), { scale: 0.5, opacity: 0, duration: 1.5, ease: "expo.out", clearProps: "scale,opacity,transform" });
    gsap.from(all(".dish img"), { scale: 0, duration: 1, stagger: 0.09, delay: 0.3, ease: "back.out(1.7)", clearProps: "all" });
    gsap.fromTo(all(".hand"), { rotation: -360 }, { rotation: 0, svgOrigin: "100 100", ease: "none", scrollTrigger: { trigger: all(".late")[0], start: "top 80%", end: "center center", scrub: 1 } });
    gsap.from(all(".ways a"), { y: 90, opacity: 0, stagger: 0.14, duration: 1.1, ease, scrollTrigger: { trigger: all(".ways")[0], start: "top 78%" } });
  }
  all("[data-words]").forEach((el) => {
    const s = SplitText.create(el, { type: "words" });
    gsap.from(s.words, { opacity: 0.16, stagger: 0.1, scrollTrigger: { trigger: el, start: "top 85%", end: "top 25%", scrub: true } });
  });
  all(".fire > img").forEach((el) => gsap.fromTo(el, { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: el.parentElement, scrub: true } }));

  if (page === "menu") {
    all(".course").forEach((c) => gsap.from(c.querySelectorAll("li"), { x: -50, opacity: 0, stagger: 0.06, duration: 0.7, ease, clearProps: "all", scrollTrigger: { trigger: c, start: "top 82%" } }));
  }
  if (page === "tasting") {
    const media = gsap.matchMedia();
    const rail = all("[data-rail]")[0];
    media.add("(min-width: 60rem)", () => {
      const go = () => rail.scrollWidth - window.innerWidth;
      const slide = gsap.to(rail, { x: () => -go(), ease: "none", scrollTrigger: { trigger: rail.parentElement, pin: true, start: "top top+=54", end: () => `+=${go()}`, scrub: 0.6, invalidateOnRefresh: true } });
      all(".disc img").forEach((d) => gsap.fromTo(d, { rotation: -70, scale: 1.2 }, { rotation: 20, ease: "none", scrollTrigger: { trigger: d, containerAnimation: slide, start: "left right", end: "right left", scrub: true } }));
    });
    media.add("(max-width: 59.99rem)", () => {
      rail.parentElement.style.overflowX = "auto";
    });
  }
  if (page === "kitchen") {
    all(".three img").forEach((i) => gsap.fromTo(i, { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { trigger: i, start: "top bottom", end: "top 60px", scrub: true } }));
  }
}
