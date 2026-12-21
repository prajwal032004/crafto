"use client";

import { useRef } from "react";
import { links } from "@/lib/config";
import type { Template } from "@/lib/templates/list";
import { useGsap } from "@/lib/useGsap";
import { preview } from "./TemplateCard";

type Props = { rows: Template[][]; className?: string; windowClass: string };

/** Rows of previews that drift by themselves and speed up with the scroll. */
export function TemplateStrip({ rows, className = "", windowClass }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useGsap(root, ({ gsap, ScrollTrigger }) => {
    const events = new AbortController();
    gsap.utils.toArray<HTMLElement>("[data-strip]").forEach((row, i) => {
      const loop = gsap.fromTo(
        row,
        { xPercent: i % 2 ? -50 : 0 },
        { xPercent: i % 2 ? 0 : -50, duration: 70, ease: "none", repeat: -1, paused: true },
      );
      let hovering = false;
      const speedTo = gsap.quickTo(loop, "timeScale", { duration: .45, ease: "power2.out" });
      const settle = gsap.delayedCall(.2, () => speedTo(hovering ? 0 : 1)).pause();
      ScrollTrigger.create({
        trigger: root.current,
        onToggle: ({ isActive }) => (isActive ? loop.play() : loop.pause()),
        onUpdate: (self) => {
          if (hovering) return;
          speedTo(1 + Math.min(3, Math.abs(self.getVelocity()) / 550));
          settle.restart(true);
        },
      });
      const hover = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        hovering = event.type === "pointerenter";
        speedTo(hovering ? 0 : 1);
      };
      row.addEventListener("pointerenter", hover, { signal: events.signal });
      row.addEventListener("pointerleave", hover, { signal: events.signal });
    });
    return () => events.abort();
  });

  return (
    <div ref={root} className={`flex flex-col gap-3 overflow-hidden ${className}`}>
      {rows.map((row, r) => (
        <div key={r} data-strip className="flex w-max min-h-0 grow">
          {/* Twice over, so the loop has no seam. The copy is hidden from everyone but the eye. */}
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy ? true : undefined} className="flex gap-3 pr-3">
              {row.map(({ slug, name }) => (
                <a
                  key={slug}
                  href={`${links.templates}${slug}/`}
                  tabIndex={copy ? -1 : undefined}
                  aria-label={`Open the ${name} template`}
                  className={`block shrink-0 overflow-hidden transition-opacity duration-300 hover:opacity-85 ${windowClass}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preview(slug)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="size-full object-cover object-top"
                  />
                </a>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
