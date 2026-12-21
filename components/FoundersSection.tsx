"use client";

import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { founders } from "@/lib/content";
import { useGsap } from "@/lib/useGsap";
import { AnimatedText } from "./AnimatedText";
import { Tag } from "./SectionHeading";

/** Two portraits and names at monument scale, drawing together from either side on scroll. */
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
      data-fit
      className="fit overflow-clip bg-onyx text-white max-lg:py-20"
    >
      <div className="shell lg:flex lg:grow lg:flex-col lg:justify-between">
        <div>
          <Tag dark>{founders.eyebrow}</Tag>
          <AnimatedText
            text={founders.headline}
            className="heading mt-6 max-w-[13em] lg:mt-4 lg:max-w-none"
          />
        </div>
        <ul data-names className="mt-14 lg:mt-6">
          {founders.people.map(({ name, focus, photo, portfolio }, i) => (
            <li
              key={name}
              data-name
              className={`flex w-fit items-center gap-[clamp(0.875rem,2.4vw,2.75rem)] ${
                i ? "ml-auto mt-10 flex-row-reverse lg:mt-[clamp(1rem,4svh,3rem)]" : ""
              }`}
            >
              {/* The name beside it says who this is */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo}
                width={640}
                height={640}
                alt=""
                loading="lazy"
                decoding="async"
                className="size-[clamp(3.25rem,18vw,17.5rem)] lg:size-[min(18vw,27svh,17.5rem)] shrink-0 rounded-full object-cover"
              />
              <div className={`flex flex-col ${i ? "items-end" : "items-start"}`}>
                <span className="meta flex items-center gap-2 text-white/75 max-[360px]:gap-1 max-[360px]:text-[.7rem]">
                  <span aria-hidden className="size-2 rounded-full bg-ember" />
                  {founders.role}
                  <a
                    href={portfolio}
                    target="_blank"
                    rel="noopener"
                    aria-label={`${name}'s portfolio (opens in a new tab)`}
                    className="group/p ml-2 flex min-h-11 items-center gap-1 text-white lg:min-h-8"
                  >
                    <span className="border-b border-white/40 transition-colors duration-300 group-hover/p:border-ember">
                      Portfolio
                    </span>
                    <ArrowUpRight size={14} aria-hidden className="text-ember" />
                  </a>
                </span>
                <span className="hero-word mt-2">
                  <span className="display whitespace-nowrap text-[clamp(2rem,12vw,11.25rem)] lg:text-[min(12.5vw,21svh,11.25rem)] leading-[0.98] [animation:none]">
                    {name}
                  </span>
                </span>
                <span
                  className={`mt-2 text-balance text-[clamp(1.0625rem,1.7vw,1.625rem)] leading-[1.2] tracking-[-0.02em] text-white/85 ${
                    i ? "text-right" : ""
                  }`}
                >
                  {focus}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
