"use client";

import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { links } from "@/lib/config";
import { notFound } from "@/lib/content";
import { useGsap } from "@/lib/useGsap";

/** A monument 404. The line runs in straight, loses its way through the zero, and stops. */
export function NotFoundScene() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, ({ gsap }) => {
    const trail = root.current!.querySelector<SVGPathElement>("[data-trail]")!;
    const dot = root.current!.querySelector<SVGCircleElement>("[data-dot]")!;
    const length = trail.getTotalLength();
    const head = { p: 0 };

    gsap
      .timeline({ defaults: { ease: "power3.out" } })
      .from("[data-digit]", { yPercent: 105, duration: 1.1, stagger: 0.09 })
      .to(
        head,
        {
          p: 1,
          duration: 2.6,
          ease: "power2.inOut",
          onUpdate: () => {
            const at = trail.getPointAtLength(head.p * length);
            trail.style.strokeDashoffset = String(1 - head.p);
            dot.setAttribute("cx", String(at.x));
            dot.setAttribute("cy", String(at.y));
          },
          onStart: () => void (trail.style.strokeDashoffset = "1"),
        },
        0.35,
      );

    if (!window.matchMedia("(pointer: fine)").matches) return;
    const shifts = gsap.utils.toArray<HTMLElement>("[data-layer]").map((el) => ({
      x: gsap.quickTo(el, "x", { duration: 1, ease: "power3.out" }),
      y: gsap.quickTo(el, "y", { duration: 1, ease: "power3.out" }),
      depth: Number(el.dataset.layer),
    }));
    const onMove = (e: PointerEvent) => {
      for (const { x, y, depth } of shifts) {
        x((e.clientX / window.innerWidth - 0.5) * depth);
        y((e.clientY / window.innerHeight - 0.5) * depth);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  });

  return (
    <main
      ref={root}
      id="top"
      data-tone="dark"
      className="hero-sky relative flex min-h-svh flex-col justify-between overflow-clip pt-20 text-white"
    >
      <div aria-hidden className="relative flex grow items-center justify-center">
        <div className="display flex text-[min(56vw,74svh)]">
          {["4", "0", "4"].map((digit, i) => (
            <div key={i} data-layer={i === 1 ? 14 : 34} className="overflow-hidden">
              <span data-digit className="digit block">
                {digit}
              </span>
            </div>
          ))}
        </div>
        <div data-layer="-26" className="absolute inset-0">
          <svg
            viewBox="0 0 1440 600"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            className="size-full overflow-visible"
          >
            <path
              data-trail
              d="M-400 300H470c70 0 110-120 220-130 130-10 190 120 110 200-70 70-190 40-180-40 8-70 110-90 160-40 44 44 10 96-34 92"
              stroke="#fff"
              strokeWidth="2.5"
              pathLength={1}
              strokeDasharray="1"
            />
            <circle data-dot cx="746" cy="382" r="11" fill="#ff6436" />
          </svg>
        </div>
      </div>

      <div className="shell relative grid gap-x-10 gap-y-6 pb-10 lg:grid-cols-12 lg:items-end">
        <h1 className="heading max-w-[10em] lg:col-span-6">{notFound.headline}</h1>
        <div className="lg:col-span-5 lg:col-start-8">
          <p className="lede max-w-[32em]">{notFound.body}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              href="/"
              className="group flex items-center gap-5 rounded-full bg-onyx py-2 pl-6 pr-2 text-[1.125rem] tracking-[-0.02em] transition-colors duration-300 hover:bg-black"
            >
              {notFound.home}
              <span className="grid size-11 place-items-center rounded-full bg-white text-onyx">
                <ArrowRight
                  aria-hidden
                  size={19}
                  className="transition-transform duration-500 ease-weighted group-hover:translate-x-1"
                />
              </span>
            </a>
            <a
              href={links.discuss}
              className="flex min-h-11 items-center border-b border-white/60 text-[1.125rem] tracking-[-0.02em] transition-colors hover:border-white"
            >
              {notFound.contact}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
