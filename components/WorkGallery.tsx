"use client";

import { Fragment, useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { links } from "@/lib/config";
import { projects, work, type Project } from "@/lib/content";
import { useGsap } from "@/lib/useGsap";
import { PillLink } from "./PillLink";
import { SiteWindow, WindowBar } from "./SiteWindow";

/**
 * Full-height sheets. Each one docks, holds still for the length of the empty `hold`
 * after it, then the next slides over. Large screens do this from CSS; smaller ones
 * only when every sheet fits, which `data-held` on the root records.
 */
const sheet =
  "max-lg:py-16 lg:py-24 pinned:sticky pinned:top-0 pinned:h-svh pinned:pb-12 " +
  "max-lg:group-data-held/work:sticky max-lg:group-data-held/work:top-0 max-lg:group-data-held/work:h-svh " +
  "max-lg:group-data-held/work:pb-5";
const hold = "hidden h-[12svh] pinned:block max-lg:group-data-held/work:block";
/** Navbar clearance plus bottom padding around a held sheet on small screens */
const HELD_PADDING = 84;
const row = "shell grid h-full origin-top max-lg:content-center gap-x-10 gap-y-8 lg:grid-cols-12";
const copy = "flex flex-col lg:col-span-4 lg:justify-between";
const title = "display text-[clamp(3.5rem,6.6vw,7.25rem)]";
const frame =
  "relative block text-[clamp(11px,1vw,16px)] lg:col-span-8 lg:self-center lg:ml-auto lg:w-full pinned:max-w-[calc((100svh-12rem)*1.5)]";

/** Project shortcuts reuse the real site captures from the studio monitor. */
export function WorkPreview() {
  const root = useRef<HTMLDivElement>(null);
  useGsap(root, ({ gsap }) => {
    const hero = root.current!.parentElement;
    const cards = root.current!.querySelectorAll("a");
    gsap.from(cards, {
      opacity: 0, stagger: .12, duration: .85, ease: "power3.out",
    });
    gsap.to(root.current, {
      yPercent: 28, scale: .9, ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom 20%", scrub: .4 },
    });
    cards.forEach((card) => {
      gsap.to(card.querySelector("img"), {
        yPercent: -14, ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: .35 },
      });
    });
  });
  return (
    <div ref={root} className="work-preview">
      {projects.map((project, i) => (
        <a key={project.domain} href={`#project-${i + 1}`} aria-label={project.name}>
          <SiteWindow project={project} eager className="size-full" />
        </a>
      ))}
    </div>
  );
}

export function WorkGallery() {
  const root = useRef<HTMLDivElement>(null);

  // Measured rather than a media query, so a phone's collapsing address bar can't toggle it.
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let width = 0;
    const measure = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      delete el.dataset.held;
      const screen = el.querySelector<HTMLElement>("[data-screen]")!.offsetHeight;
      const rows = [...el.querySelectorAll<HTMLElement>("[data-row]")];
      if (rows.every((r) => r.offsetHeight + HELD_PADDING <= screen)) el.dataset.held = "";
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useGsap(root, ({ gsap }) => {
    const select = gsap.utils.selector(root);
    const sheets = select<HTMLElement>("article");

    // A held sheet recedes while the next one slides over it.
    sheets.slice(0, -1).forEach((current, i) => {
      if (getComputedStyle(current).position !== "sticky") return;
      gsap.to(current.querySelector("[data-row]"), {
        scale: 0.93,
        opacity: 0.35,
        ease: "none",
        scrollTrigger: { trigger: sheets[i + 1], start: "top bottom", end: "top top", scrub: true },
      });
    });

    // Each screen opens from its centre line while the image settles to full size.
    select<HTMLElement>("[data-frame]").forEach((area) => {
      const held = area.closest("article")!;
      const scrollTrigger =
        getComputedStyle(held).position === "sticky"
          ? { trigger: held, start: "top 85%", end: "top top", scrub: 0.5 }
          : { trigger: area, start: "top 92%", end: "top 35%", scrub: 0.5 };
      gsap
        .timeline({ scrollTrigger, defaults: { ease: "none" } })
        .from(area, { clipPath: "inset(22% 16% 22% 16%)" }, 0)
        .from(area.querySelector("img"), { scale: 1.18 }, 0);
    });

    // The open slot sketches itself in.
    gsap.from("[data-sketch] path", {
      strokeDashoffset: 1,
      stagger: 0.08,
      duration: 1.1,
      ease: "power3.inOut",
      scrollTrigger: { trigger: "[data-sketch]", start: "top 65%" },
    });

    if (!window.matchMedia("(pointer: fine)").matches) return;

    // A "Visit site" badge follows the pointer across each screen.
    const cleanups = select<HTMLElement>("[data-frame]").map((area) => {
      const badge = area.querySelector<HTMLElement>("[data-badge]")!;
      gsap.set(badge, { xPercent: -50, yPercent: -50, scale: 0 });
      const x = gsap.quickTo(badge, "x", { duration: 0.5, ease: "power3.out" });
      const y = gsap.quickTo(badge, "y", { duration: 0.5, ease: "power3.out" });
      const follow = (e: PointerEvent, snap = false) => {
        const box = area.getBoundingClientRect();
        const px = e.clientX - box.left;
        const py = e.clientY - box.top;
        if (snap) {
          x(px, px);
          y(py, py);
        } else {
          x(px);
          y(py);
        }
      };
      const size = (scale: number) =>
        gsap.to(badge, { scale, duration: 0.35, ease: "power3.out", overwrite: "auto" });
      const enter = (e: PointerEvent) => {
        follow(e, true);
        size(1);
      };
      const move = (e: PointerEvent) => follow(e);
      const leave = () => void size(0);
      area.addEventListener("pointerenter", enter);
      area.addEventListener("pointermove", move);
      area.addEventListener("pointerleave", leave);
      return () => {
        area.removeEventListener("pointerenter", enter);
        area.removeEventListener("pointermove", move);
        area.removeEventListener("pointerleave", leave);
      };
    });
    return () => cleanups.forEach((clean) => clean());
  });

  return (
    <div ref={root} className="group/work relative">
      <div data-screen aria-hidden className="pointer-events-none invisible absolute h-svh" />
      {projects.map((project, i) => (
        <Fragment key={project.domain}>
          <ProjectSheet index={i} project={project} dark={i % 2 === 0} />
          <div aria-hidden className={hold} />
        </Fragment>
      ))}
      <NextSheet />
      <div aria-hidden className={hold} />
    </div>
  );
}

function ProjectSheet({ index, project, dark }: { index: number; project: Project; dark: boolean }) {
  return (
    <article
      id={`project-${index + 1}`}
      data-tone={dark ? "dark" : undefined}
      className={`${sheet} ${dark ? "bg-onyx text-white" : "bg-mist text-ink"}`}
    >
      <div data-row className={row}>
        <div className={copy}>
          <h2 className={title}>{project.name}</h2>
          <div className="max-lg:mt-5">
            <p className={`lede max-w-[24em] ${dark ? "text-white/75" : "text-graphite"}`}>
              {project.body}
            </p>
            <a
              href={project.url}
              target="_blank"
              rel="noopener"
              className={`meta mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border px-4 transition-colors duration-300 ${
                dark
                  ? "border-white/25 hover:bg-white hover:text-onyx"
                  : "border-onyx/40 hover:bg-onyx hover:text-white"
              }`}
            >
              {project.domain}
              <ArrowUpRight size={15} aria-hidden />
            </a>
          </div>
        </div>
        {/* Same destination as the link above, so it stays out of the tab order */}
        <a
          data-frame
          href={project.url}
          target="_blank"
          rel="noopener"
          tabIndex={-1}
          aria-hidden
          className={`${frame} overflow-hidden bg-black`}
        >
          <WindowBar>{project.domain}</WindowBar>
          <span className="block overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.still.src}
              width={project.still.width}
              height={project.still.height}
              alt=""
              decoding="async"
              className="h-auto w-full"
            />
          </span>
          <span
            data-badge
            style={{ transform: "scale(0)" }}
            className="meta pointer-events-none absolute left-0 top-0 flex size-28 items-center justify-center rounded-full bg-white text-onyx"
          >
            Visit site
          </span>
        </a>
      </div>
    </article>
  );
}

const strokes = [
  "M60 70c50-8 130 6 190-2",
  "M60 150c90-10 200 8 300-2M60 190c70-8 150 6 220-1",
  "M60 240c60-5 120 4 190 0M60 262c50-4 90 3 140 0",
  "M470 100c90-8 180-3 270 2 5 70-3 130 1 190-90 7-180 0-270 3-6-64 3-130-1-195Z",
  "M474 104c90 60 180 120 264 186M738 106c-90 60-176 120-262 184",
  "M60 350c66-6 134 1 200 0 3 40-2 70 1 100-68 4-136-2-201 0 4-34-2-66 0-100Z",
  "M300 350c66-6 134 2 200 0 3 40-2 70 1 100-68 3-136-3-201 0 4-34-1-66 0-100Z",
  "M540 352c66-7 134 1 200-2 3 40-2 70 1 100-68 3-136-2-201 0 3-34-2-66 0-98Z",
];

function NextSheet() {
  const { next } = work;
  return (
    <article className={`${sheet} bg-canvas text-ink`}>
      <div data-row className={row}>
        <div className={copy}>
          <h2 className={title}>{next.title}</h2>
          <div className="max-lg:mt-5">
            <p className="lede max-w-[24em] text-stone">{next.body}</p>
            <div className="mt-6">
              <PillLink href={links.discuss} look="dark">
                {next.action}
              </PillLink>
            </div>
          </div>
        </div>
        <div aria-hidden className={`${frame} border border-dashed border-graphite/60`}>
          <WindowBar light>
            {next.domain}
            <span className="caret ml-0.5 inline-block h-[1.2em] w-[2px] bg-ember" />
          </WindowBar>
          <svg
            data-sketch
            viewBox="0 0 800 500"
            fill="none"
            stroke="#6b6a6c"
            strokeWidth="1.5"
            className="block w-full"
          >
            {strokes.map((d) => (
              <path key={d} d={d} pathLength={1} strokeDasharray="1" />
            ))}
            <path
              d="M604 152c-70-18-118 36-54 64 72 28 156-26 88-64-14-7-28-8-42-6"
              stroke="#ff6436"
              strokeWidth="2.5"
              pathLength={1}
              strokeDasharray="1"
            />
          </svg>
        </div>
      </div>
    </article>
  );
}
