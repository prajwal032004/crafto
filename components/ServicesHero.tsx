"use client";

import { useRef } from "react";
import { useScroll, useTransform } from "framer-motion";
import * as m from "framer-motion/m";
import { services, servicesPage } from "@/lib/services";
import { Tag } from "./SectionHeading";

const pill =
  "meta flex min-h-11 items-center rounded-full border px-3.5 transition-colors duration-300 lg:min-h-9";

/** The page title beside the "T." mark, whose three pieces drift apart on scroll. */
export function ServicesHero() {
  const root = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: root, offset: ["start start", "end start"] });
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "-40%"]);
  const stem = useTransform(scrollYProgress, [0, 1], ["0%", "-65%"]);
  const dot = useTransform(scrollYProgress, [0, 1], ["0%", "-90%"]);
  const piece = "absolute inset-0 size-full overflow-visible";

  return (
    <section
      ref={root}
      data-tone="dark"
      className="relative flex flex-col justify-center overflow-clip bg-[linear-gradient(#161616_22%,#3c3a3e_68%,#77757b)] pb-12 pt-24 text-white lg:min-h-[min(100svh,46rem)]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute right-[6%] top-[27%] hidden aspect-square w-[min(26vw,52svh)] lg:block"
      >
        <m.svg viewBox="0 0 48 48" className={piece} style={{ y: bar }}>
          <path d="M6 13H34" stroke="#f7f6f2" strokeWidth="9.5" />
        </m.svg>
        <m.svg viewBox="0 0 48 48" className={piece} style={{ y: stem }}>
          <path d="M20 19V41.5" stroke="#a2a2a2" strokeWidth="9.5" />
        </m.svg>
        <m.svg viewBox="0 0 48 48" className={piece} style={{ y: dot }}>
          <circle cx="35.5" cy="36.9" r="4.6" fill="#ff6436" />
        </m.svg>
      </div>
      <div className="shell relative">
        <Tag dark>{servicesPage.eyebrow}</Tag>
        <h1 className="display mt-5 text-[12.2vw] leading-[1.04] lg:text-[min(7.4vw,14.5svh)]">
          <span className="sr-only">{servicesPage.title.join(" ")}</span>
          {servicesPage.title.map((line, i) => (
            <span key={line} aria-hidden className="block">
              <span className="hero-word" style={{ "--i": i * 2 } as React.CSSProperties}>
                <span>{line}</span>
              </span>
            </span>
          ))}
        </h1>
        <div className="hero-fade">
          <p className="lede mt-5 max-w-[32em] text-white/90">{servicesPage.intro}</p>
          <nav aria-label="Services" className="mt-6 flex flex-wrap gap-1.5">
            {services.map(({ slug, title }) => (
              <a
                key={slug}
                href={`#${slug}`}
                className={`${pill} border-white/40 hover:bg-white hover:text-onyx`}
              >
                {title}
              </a>
            ))}
            <a href="#included" className={`${pill} border-white bg-white text-onyx hover:bg-mist`}>
              What's included
            </a>
          </nav>
        </div>
      </div>
    </section>
  );
}
