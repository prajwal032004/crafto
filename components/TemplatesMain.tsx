"use client";

import { useRef, type ReactNode } from "react";
import { useGsap } from "@/lib/useGsap";

export function TemplatesMain({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGsap(root, ({ gsap }) => {
    const media = gsap.matchMedia();
    media.add("(min-width: 1024px)", () => {
      const hero = root.current!.firstElementChild;
      gsap.to(".catalogue-wall", {
        scale: 1.18,
        yPercent: 9,
        ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.5 },
      });
      // The wall turns a little towards the pointer.
      const events = new AbortController();
      const slope = hero!.querySelector(".wall-slope");
      const turn = gsap.quickTo(slope, "--turn", { duration: 1.4, ease: "power3.out" });
      const tip = gsap.quickTo(slope, "--tip", { duration: 1.4, ease: "power3.out" });
      hero!.addEventListener("pointermove", (e) => {
        const { clientX, clientY, pointerType } = e as PointerEvent;
        if (pointerType !== "mouse") return;
        turn((clientX / innerWidth - 0.5) * 7);
        tip((clientY / innerHeight - 0.5) * -5);
      }, { signal: events.signal });
      for (const section of root.current!.querySelectorAll("[data-category]")) {
        gsap.from(section.querySelector(".ct-window"), {
          clipPath: "inset(0 0 46% 0 round 14px)",
          ease: "power2.out",
          scrollTrigger: { trigger: section, start: "top 92%", end: "top 30%", scrub: 0.35 },
        });
        gsap.from(section.querySelectorAll(".ct-list li"), {
          opacity: 0,
          y: 26,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.07,
          scrollTrigger: { trigger: section, start: "top 58%" },
        });
      }
      return () => events.abort();
    });
    return () => media.revert();
  });
  return <main ref={root} id="top">{children}</main>;
}
