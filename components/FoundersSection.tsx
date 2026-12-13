"use client";

import { useRef } from "react";
import { founders } from "@/lib/content";
import { useGsap } from "@/lib/useGsap";
import { AnimatedText } from "./AnimatedText";
import { Tag } from "./SectionHeading";

/** Two names at monument scale, drawing together from either side on scroll. */
export function FoundersSection() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, ({ gsap }) => {
    gsap.utils.toArray<HTMLElement>("[data-name]").forEach((name, i) => {
      gsap.from(name, {
        xPercent: i ? 22 : -22,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-names]",
          start: "top bottom",
          end: "top 45%",
          scrub: 0.7,
        },
      });
    });
  });

  return (
    <section
      ref={root}
      id="founders"
      data-tone="dark"
      className="overflow-clip bg-onyx py-20 text-white lg:py-28"
    >
      <div className="shell">
        <Tag dark>{founders.eyebrow}</Tag>
        <AnimatedText text={founders.headline} className="heading mt-6 max-w-[13em]" />
        <ul data-names className="mt-14 lg:mt-20">
          {founders.names.map((name, i) => (
            <li
              key={name}
              data-name
              className={`flex w-fit flex-col ${i ? "ml-auto mt-8 items-end lg:mt-4" : "items-start"}`}
            >
              <span className="meta flex items-center gap-2 text-white/75">
                <span aria-hidden className="size-2 rounded-full bg-ember" />
                {founders.role}
              </span>
              <span className="hero-word mt-2">
                <span className="display text-[clamp(4.25rem,14.5vw,15rem)] leading-[0.98] [animation:none]">
                  {name}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
