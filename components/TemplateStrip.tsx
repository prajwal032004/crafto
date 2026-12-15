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
    gsap.utils.toArray<HTMLElement>("[data-strip]").forEach((row, i) => {
      const loop = gsap.fromTo(
        row,
        { xPercent: i % 2 ? -50 : 0 },
        { xPercent: i % 2 ? 0 : -50, duration: 70, ease: "none", repeat: -1 },
      );
      ScrollTrigger.create({
        trigger: root.current,
        onToggle: ({ isActive }) => (isActive ? loop.play() : loop.pause()),
        onUpdate: (self) => {
          const speed = 1 + Math.min(7, Math.abs(self.getVelocity()) / 260);
          gsap.to(loop, { timeScale: speed, duration: 0.25, overwrite: true });
          gsap.to(loop, { timeScale: 1, duration: 1.4, delay: 0.25 });
        },
      });
      row.addEventListener("pointerenter", () => gsap.to(loop, { timeScale: 0, duration: 0.6, overwrite: true }));
      row.addEventListener("pointerleave", () => gsap.to(loop, { timeScale: 1, duration: 0.6, overwrite: true }));
    });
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
