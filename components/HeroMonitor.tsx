"use client";

import { useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { projects } from "@/lib/content";
import { useGsap } from "@/lib/useGsap";
import { SiteWindow } from "./SiteWindow";

/** Cursor route for one site: where it rests (percent of screen) and how far the page has scrolled. */
const routes = [
  { x: 64, y: 34, scroll: 0 },
  { x: 30, y: 58, scroll: 0.22 },
  { x: 70, y: 42, scroll: 0.46 },
  { x: 42, y: 66, scroll: 0.74 },
  { x: 52, y: 56, scroll: 1 },
];

/** A desktop monitor browsing the studio's live sites, one after the other. */
export function HeroMonitor() {
  const root = useRef<HTMLDivElement>(null);
  const playback = useRef<gsap.core.Timeline | null>(null);
  const userPaused = useRef(false);
  const [paused, setPaused] = useState(false);

  useGsap(root, ({ gsap, ScrollTrigger }) => {
    const select = gsap.utils.selector(root);
    const windows = select("[data-window]");
    const strips = select<HTMLImageElement>("[data-strip]");
    const pointer = select("[data-pointer]");
    const arrow = select("[data-arrow]");
    const ring = select("[data-ring]");

    const tl = gsap.timeline({ repeat: -1, paused: true, defaults: { ease: "power2.inOut" } });
    // Percent transforms from the markup arrive as pixels; restate them for GSAP.
    gsap.set(windows, { y: 0 });
    gsap.set(pointer, { x: 0, y: 0, xPercent: 50, yPercent: 70 });

    tl.set(windows, { yPercent: (i) => (i ? 100 : 0), zIndex: (i) => i + 1 }, 0);

    windows.forEach((_, i) => {
      const strip = strips[i];
      const view = strip.parentElement!;
      const travel = () => -(strip.offsetHeight - view.offsetHeight);

      routes.forEach(({ x, y, scroll }, step) => {
        const at = step === 0 ? "+=0.2" : "+=0.45";
        tl.to(pointer, { xPercent: x, yPercent: y, duration: step ? 1.5 : 0.9 }, at);
        if (step) tl.to(strip, { y: () => travel() * scroll, duration: 1.7 }, "<0.1");
      });

      // Click, then the next site slides over this one.
      tl.to(arrow, { scale: 0.8, duration: 0.12, ease: "power1.out" }, "+=0.15")
        .fromTo(
          ring,
          { scale: 0.3, opacity: 1 },
          { immediateRender: false, scale: 1.6, opacity: 0, duration: 0.55, ease: "power2.out" },
          "<",
        )
        .to(arrow, { scale: 1, duration: 0.2, ease: "power1.out" }, ">-0.35");

      const next = (i + 1) % windows.length;
      tl.set(strips[next], { y: 0 })
        .set(windows[next], { yPercent: 100, zIndex: windows.length + 1 + i })
        .to(windows[next], { yPercent: 0, duration: 1, ease: "expo.inOut" });
    });
    playback.current = tl;

    // Only run while it can be seen.
    ScrollTrigger.create({
      trigger: root.current,
      start: "top bottom",
      end: "bottom top",
      onToggle: ({ isActive }) => {
        if (isActive && !userPaused.current) tl.play();
        else tl.pause();
      },
    });
    if (root.current!.getBoundingClientRect().top < window.innerHeight) tl.play();

    // Entrance: swing up from below, then power on. Skipped if GSAP arrives after the
    // monitor is already showing, so it never jumps.
    if (performance.now() < 2500 && window.scrollY < 80) {
      gsap
        .timeline()
        .from("[data-rise]", {
          y: "34em",
          z: "-40em",
          rotationX: 24,
          rotationY: 34,
          duration: 2,
          ease: "expo.out",
        })
        .fromTo(
          "[data-power]",
          { opacity: 1 },
          { opacity: 0, duration: 0.9, ease: "power2.inOut" },
          0.7,
        )
        .from("[data-glare]", { xPercent: -45, duration: 1.8, ease: "power3.out" }, 0.7);
    }

    const hero = root.current!.closest("section")!;
    const about = document.getElementById("about");
    gsap.to(hero.querySelector("h1"), {
      yPercent: 16, opacity: .2, ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "55% top", scrub: .3 },
    });
    if (about) {
      const stats = about.querySelectorAll("dl > div");
      gsap.from(stats, {
        y: 16, opacity: .5, duration: .65, stagger: .075, ease: "power3.out",
        scrollTrigger: { trigger: about, start: "top 96%", once: true },
      });
      gsap.to(about.querySelector(".ghost"), {
        xPercent: 1.25, ease: "none",
        scrollTrigger: { trigger: about, start: "top bottom", end: "top -50%", scrub: .5 },
      });
    }
    // Scrolling turns the monitor to face the visitor.
    gsap.fromTo(
      "[data-body]",
      // The offset cancels the sideways pull of perspective, so it reads as centred.
      { x: "5.6em", rotation: 4, rotationY: 21, rotationX: 4 },
      {
        x: 0,
        rotation: 0,
        rotationY: 0,
        rotationX: 0,
        scale: 1.06,
        ease: "none",
        scrollTrigger: { start: 0, end: () => window.innerHeight * 0.6, scrub: 0.6 },
      },
    );

    if (!window.matchMedia("(pointer: fine)").matches) return;

    // The monitor turns to follow the cursor; shadow and glare move against it for depth.
    const follow = (target: string, property: string, duration: number) =>
      gsap.quickTo(target, property, { duration, ease: "power3.out" });
    const turnY = follow("[data-tilt]", "rotationY", 1.1);
    const turnX = follow("[data-tilt]", "rotationX", 1.1);
    const driftX = follow("[data-tilt]", "x", 1.3);
    const driftY = follow("[data-tilt]", "y", 1.3);
    const shadowX = follow("[data-shadow]", "x", 1.5);
    const glareX = follow("[data-glare]", "x", 1.2);

    const aim = (nx: number, ny: number) => {
      // The resting pose already faces right, so it has further to turn towards the left.
      turnY(nx < 0 ? nx * 44 : nx * 14);
      turnX(ny * -13);
      driftX(nx * 34);
      driftY(ny * 12);
      shadowX(nx * -46);
      glareX(nx * 190);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && window.scrollY < hero.offsetHeight) {
        aim(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
      }
    };
    const onLeave = () => aim(0, 0);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  });

  const toggle = () => {
    userPaused.current = !userPaused.current;
    setPaused(userPaused.current);
    if (userPaused.current) playback.current?.pause();
    else playback.current?.play();
  };

  return (
    <div
      ref={root}
      className="relative text-[0.88vw] sm:text-[0.66vw] lg:text-[min(0.46vw,0.62svh,0.54rem)] pb-[12em]"
    >
      {/* Soft contact shadow on the backdrop */}
      <div
        data-shadow
        aria-hidden
        className="absolute inset-x-[6em] top-[14em] h-[56em] bg-black/45 blur-[5em]"
      />
      <div className="relative [perspective:170em]">
        <div data-rise className="[transform-style:preserve-3d]">
          <div data-tilt className="[transform-style:preserve-3d]">
            <div
              data-body
              className="relative w-[100em] [transform-style:preserve-3d]"
              style={{ transform: "translateX(5.6em) rotateZ(4deg) rotateY(21deg) rotateX(4deg)" }}
            >
              <Stand />
              {/* Casing: the edges that show when the monitor is turned */}
              <div className="absolute inset-y-0 right-0 w-[3.6em] origin-right bg-[#3a393c] [transform:rotateY(-90deg)]" />
              <div className="absolute inset-y-0 left-0 w-[3.6em] origin-left bg-linear-to-r from-[#77757a] via-[#3a393c] to-[#161616] [transform:rotateY(90deg)]" />
              <div className="absolute inset-x-0 bottom-0 h-[3.6em] origin-bottom bg-[#1b1b1c] [transform:rotateX(90deg)]" />

              <div className="relative bg-linear-to-br from-[#2b2a2d] to-[#0a0a0a] p-px">
                <div className="bg-[#080808] p-[1em] pb-[2.6em]">
                  <div className="relative aspect-[16/10] overflow-hidden bg-black text-[1.9em]">
                    {projects.map((project, i) => (
                      <div
                        key={project.domain}
                        data-window
                        className="absolute inset-0"
                        style={i ? { transform: "translateY(100%)" } : undefined}
                      >
                        <SiteWindow project={project} eager className="size-full" />
                      </div>
                    ))}
                    <div
                      aria-hidden
                      data-pointer
                      className="absolute inset-0 z-20 motion-reduce:hidden"
                      style={{ transform: "translate(50%, 70%)" }}
                    >
                      <span
                        data-ring
                        className="absolute -left-[1.6em] -top-[1.6em] size-[3.2em] rounded-full border-2 border-ember opacity-0"
                      />
                      <svg
                        data-arrow
                        viewBox="0 0 24 24"
                        className="size-[2.5em] min-h-4 min-w-4 origin-top-left"
                      >
                        <path
                          d="M2 1.5 20 11l-8 2.2L8 21 2 1.5Z"
                          fill="#fff"
                          stroke="#161616"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    {/* Glass */}
                    <div
                      aria-hidden
                      data-glare
                      className="pointer-events-none absolute -inset-x-1/2 inset-y-0 z-30 bg-[linear-gradient(112deg,transparent_38%,rgb(255_255_255/0.09)_38%,rgb(255_255_255/0.03)_52%,transparent_52%)]"
                    />
                    {/* Lifts away when the screen powers on */}
                    <div
                      aria-hidden
                      data-power
                      className="pointer-events-none absolute inset-0 z-40 bg-black opacity-0"
                    />
                  </div>
                  <span
                    aria-hidden
                    className="absolute bottom-[1em] right-[2em] size-[0.7em] rounded-full bg-ember"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={toggle}
        aria-label={paused ? "Play the website preview" : "Pause the website preview"}
        className="absolute bottom-3 right-0 z-10 grid size-11 place-items-center rounded-full border border-white/25 bg-onyx text-white transition-colors duration-300 hover:bg-white hover:text-onyx motion-reduce:hidden lg:-left-16 lg:bottom-4 lg:right-auto"
      >
        {paused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
      </button>
    </div>
  );
}

/** Neck with a cable cut-out, and a foot that sits behind the section below. */
function Stand() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 440 300"
      className="absolute left-[28em] top-[94%] w-[44em] overflow-visible [transform:translateZ(-3.6em)]"
    >
      <defs>
        <linearGradient id="neck" x1="0" x2="1">
          <stop offset="0" stopColor="#0c0c0c" />
          <stop offset=".72" stopColor="#1f1f21" />
          <stop offset="1" stopColor="#4b4a4e" />
        </linearGradient>
      </defs>
      <path
        fill="url(#neck)"
        fillRule="evenodd"
        d="M158 0h124l14 272H144L158 0Zm62 44a17 17 0 0 0-17 17v14a17 17 0 0 0 34 0V61a17 17 0 0 0-17-17Z"
      />
      <path fill="#0c0c0c" d="m36 290 40-22h288l40 22Z" />
      <path fill="#39383b" d="M36 290h368v8H36z" />
    </svg>
  );
}
