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
      for (const section of root.current!.querySelectorAll("[data-category]")) {
        const windows = section.querySelectorAll(".template-window");
        gsap.from(windows, {
          clipPath: "inset(0 0 24% 0)",
          ease: "power2.out",
          stagger: 0.05,
          scrollTrigger: { trigger: section, start: "top 95%", end: "top 32%", scrub: 0.35 },
        });
      }
    });
    return () => media.revert();
  });
  return <main ref={root} id="top">{children}</main>;
}
