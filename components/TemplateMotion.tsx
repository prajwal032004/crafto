"use client";

import { useEffect, useRef } from "react";

const note =
  "This is a concept design, so nothing was sent. Like the style? Use the orange button at the top.";

/** Buttons inside a concept website answer politely: add to bag, and the closing form. */
function wireDemo(root: HTMLElement) {
  let bag = 0;
  const click = (event: Event) => {
    const el = event.target as HTMLElement;
    const add = el.closest<HTMLButtonElement>("[data-add]");
    if (add) {
      bag += 1;
      root.querySelectorAll("[data-bag]").forEach((b) => (b.textContent = String(bag)));
      add.classList.add("in");
      add.textContent = "Added";
      return;
    }
    const demo = el.closest("button[data-demo]");
    if (demo) demo.parentElement!.querySelector("[role=status]")!.textContent = note;
  };
  const submit = (event: Event) => {
    event.preventDefault();
    (event.target as HTMLElement).querySelector("[role=status]")!.textContent = note;
  };
  root.addEventListener("click", click);
  root.addEventListener("submit", submit);
  return () => {
    root.removeEventListener("click", click);
    root.removeEventListener("submit", submit);
  };
}

async function load() {
  const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
    import("gsap/SplitText"),
    document.fonts.ready,
  ]);
  gsap.registerPlugin(ScrollTrigger, SplitText);
  return { gsap, ScrollTrigger, SplitText };
}
type Tools = Awaited<ReturnType<typeof load>>;

/** How headlines arrive. Each design names one in data-fx. */
const entrances: Record<
  string,
  { type: "lines" | "words" | "chars"; mask?: "lines"; from: gsap.TweenVars }
> = {
  lines: { type: "lines", mask: "lines", from: { yPercent: 112, duration: 1.15, stagger: 0.11, ease: "expo.out" } },
  chars: { type: "chars", from: { yPercent: 70, opacity: 0, rotation: 7, duration: 0.8, stagger: 0.024, ease: "power4.out" } },
  words: { type: "words", from: { y: 46, opacity: 0, duration: 0.95, stagger: 0.07, ease: "power3.out" } },
  blur: { type: "words", from: { opacity: 0, filter: "blur(16px)", y: 14, duration: 1.4, stagger: 0.12, ease: "power2.out" } },
  skew: { type: "lines", mask: "lines", from: { yPercent: 115, skewY: 7, duration: 1.05, stagger: 0.1, ease: "power4.out" } },
  zoom: { type: "chars", from: { scale: 0, opacity: 0, duration: 0.7, stagger: 0.022, ease: "back.out(1.9)" } },
};

function animate(root: HTMLElement, { gsap, ScrollTrigger, SplitText }: Tools) {
  const page = root.querySelector<HTMLElement>(".tpl")!;
  const all = <T extends Element = HTMLElement>(selector: string, within: ParentNode = page) =>
    Array.from(within.querySelectorAll<T>(selector));
  const style = entrances[page.dataset.fx ?? ""];

  /* ---------- Sideways sections, set first because they change the page height ---------- */
  const media = gsap.matchMedia();
  media.add("(min-width: 64rem) and (min-height: 33rem)", () => {
    const undo = all(".pan").map((section) => {
      const track = section.querySelector<HTMLElement>(".track")!;
      section.classList.add("run");
      const distance = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
      const size = () => (section.style.height = `${window.innerHeight + distance()}px`);
      size();
      ScrollTrigger.addEventListener("refreshInit", size);
      gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section, start: "top 54px", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true,
        },
      });
      return () => {
        ScrollTrigger.removeEventListener("refreshInit", size);
        section.classList.remove("run");
        section.style.height = "";
      };
    });
    return () => undo.forEach((fn) => fn());
  });

  /* ---------- Headlines ---------- */
  const headline = (el: HTMLElement, vars: gsap.TweenVars = {}) => {
    if (!style) return gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: "power3.out", ...vars });
    const split = SplitText.create(el, {
      type: style.type === "chars" ? "words,chars" : style.type,
      mask: style.mask,
    });
    return gsap.from(split[style.type], { ...style.from, ...vars, onComplete: () => split.revert() });
  };
  for (const el of all("h2[data-t]")) {
    headline(el, { scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  }

  /* ---------- Opening: curtain, headline, then the rest ---------- */
  const curtain = root.querySelector<HTMLElement>(".curtain")!;
  curtain.classList.add("live");
  const title = page.querySelector<HTMLElement>("h1")!;
  gsap
    .timeline()
    .from(curtain.firstElementChild, { yPercent: 40, opacity: 0, duration: 0.4, ease: "power3.out" })
    .to(curtain, { yPercent: -101, duration: 0.75, ease: "expo.inOut" }, "+=0.2")
    .add(headline(title), "-=0.32")
    .from(all("[data-h], .hero .kicker, .hero p:not([data-h] p), .hero .pill, .hero .badge"), {
      y: 26, opacity: 0, duration: 0.8, stagger: 0.08, ease: "power3.out", clearProps: "transform,opacity",
    }, "-=0.75");

  /* ---------- Cards and rows ---------- */
  const rows = all("[data-r]");
  gsap.set(rows, { opacity: 0, y: 44 });
  ScrollTrigger.batch(rows, {
    start: "top 94%",
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: "power3.out", clearProps: "transform,opacity",
      }),
  });

  /* ---------- Statements fill in word by word ---------- */
  for (const el of all("[data-fill]")) {
    const split = SplitText.create(el, { type: "words" });
    gsap.from(split.words, {
      opacity: 0.14, stagger: 0.06, ease: "none",
      scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 48%", scrub: 0.5 },
    });
  }

  /* ---------- Moving lines speed up with the scroll ---------- */
  for (const el of all("[data-mq]")) {
    const loop = gsap.to(el, { xPercent: -50, duration: 32, ease: "none", repeat: -1 });
    ScrollTrigger.create({
      trigger: el,
      onToggle: ({ isActive }) => (isActive ? loop.play() : loop.pause()),
      onUpdate: (self) => {
        gsap.to(loop, { timeScale: 1 + Math.min(5, Math.abs(self.getVelocity()) / 350), duration: 0.2, overwrite: true });
        gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.25 });
      },
    });
  }

  /* ---------- Opening artwork: each piece names its movement ---------- */
  const art = page.querySelector<HTMLElement>(".h-art");
  if (art) {
    const part = (name: string) => all<SVGElement>(`[data-a="${name}"]`, art);
    const centre = "50% 50%";
    const enter = 0.95; // once the curtain has lifted
    const loops = gsap.timeline();
    const loop = (target: SVGElement, vars: gsap.TweenVars) =>
      loops.add(gsap.to(target, { repeat: -1, ease: "sine.inOut", ...vars }), 0);

    part("spin").forEach((el) => loop(el, { rotation: 360, transformOrigin: centre, duration: 46, ease: "none" }));
    part("spinr").forEach((el) => loop(el, { rotation: -360, transformOrigin: centre, duration: 26, ease: "none" }));
    part("float").forEach((el, i) => loop(el, { y: i % 2 ? 16 : -16, duration: 2.8 + (i % 3) * 0.5, yoyo: true }));
    part("sway").forEach((el, i) =>
      loops.add(gsap.fromTo(el, { rotation: -2.2 }, {
        rotation: 2.2, transformOrigin: "50% 90%", duration: 2.6 + (i % 4) * 0.4, yoyo: true, repeat: -1, ease: "sine.inOut",
      }), 0));
    part("pulse").forEach((el, i) => loop(el, { scale: 1.07, opacity: "-=0.12", transformOrigin: centre, duration: 1.7 + (i % 3) * 0.35, yoyo: true }));
    part("drift").forEach((el, i) => loop(el, { x: i % 2 ? -70 : 70, duration: 9 + i * 1.5, yoyo: true }));
    part("shake").forEach((el) => loop(el, { y: 3.5, duration: 0.16, yoyo: true, ease: "power1.inOut" }));
    part("scroll").forEach((el) => loop(el, { y: 160, duration: 5, ease: "none" }));
    part("dash").forEach((el) => loop(el, { x: -140, duration: 0.8, ease: "none" }));
    part("bars").forEach((el, i) => loop(el, { scaleY: 0.35, transformOrigin: "50% 100%", duration: 0.4 + (i % 5) * 0.09, yoyo: true }));
    part("rain").forEach((el, i) =>
      loops.add(gsap.fromTo(el, { y: -260, opacity: 0 }, { y: 560, opacity: 1, duration: 1.5 + (i % 5) * 0.2, delay: (i % 9) * 0.2, repeat: -1, ease: "none" }), 0));

    part("draw").forEach((el, i) => {
      if (el.hasAttribute("stroke-dasharray")) {
        gsap.from(el, { opacity: 0, duration: 1.2, delay: enter + 0.5 });
        return;
      }
      el.setAttribute("pathLength", "1");
      gsap.fromTo(el, { strokeDasharray: "1 1", strokeDashoffset: 1 }, {
        strokeDashoffset: 0, duration: 1.7, delay: enter + i * 0.09, ease: "power2.inOut",
        onComplete: () => {
          el.removeAttribute("pathLength");
          gsap.set(el, { clearProps: "strokeDasharray,strokeDashoffset" });
        },
      });
    });
    gsap.from(part("grow"), { scaleY: 0, transformOrigin: "50% 100%", duration: 1.1, stagger: 0.09, delay: enter, ease: "expo.out" });
    gsap.from(part("pop"), { scale: 0, transformOrigin: centre, duration: 0.85, stagger: 0.1, delay: enter, ease: "back.out(1.7)" });
    gsap.from(part("type"), { opacity: 0, duration: 0.01, stagger: 0.28, delay: enter });

    const scrub = { trigger: art, start: "top top", end: "bottom top", scrub: 0.6 };
    gsap.to(part("par"), { y: 90, ease: "none", scrollTrigger: scrub });
    gsap.to(art.querySelector("svg"), { scale: 1.06, transformOrigin: centre, ease: "none", scrollTrigger: scrub });
    // Nothing keeps moving once it is off screen.
    ScrollTrigger.create({ trigger: art, start: "top bottom", end: "bottom top", onToggle: (s) => (s.isActive ? loops.play() : loops.pause()) });
  }

  /* ---------- The name at the bottom slides in ---------- */
  const mark = page.querySelector<HTMLElement>("footer > b");
  if (mark) {
    gsap.from(mark, {
      xPercent: 14, ease: "none", scrollTrigger: { trigger: mark, start: "top bottom", end: "bottom 82%", scrub: 0.6 },
    });
  }

  /* ---------- Buttons lean towards the pointer ---------- */
  media.add("(hover: hover) and (pointer: fine)", () => {
    const off = all(".btn").map((el) => {
      const x = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
      const y = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
      const move = (e: PointerEvent) => {
        const b = el.getBoundingClientRect();
        x((e.clientX - b.left - b.width / 2) * 0.16);
        y((e.clientY - b.top - b.height / 2) * 0.24);
      };
      const leave = () => { x(0); y(0); };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    });
    return () => off.forEach((fn) => fn());
  });

  ScrollTrigger.refresh();
}

/** Brings a concept website to life. Without GSAP, or with reduced motion, it is simply complete. */
export function TemplateMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const unwire = wireDemo(el);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return unwire;

    let disposed = false;
    let context: gsap.Context | undefined;
    load().then((tools) => {
      if (!disposed) context = tools.gsap.context(() => animate(el, tools), el);
    });
    return () => {
      disposed = true;
      unwire();
      context?.revert();
    };
  }, []);

  return <div ref={root}>{children}</div>;
}
