"use client";

import { useRef } from "react";
import { useScroll } from "framer-motion";
import * as m from "framer-motion/m";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { links } from "@/lib/config";
import { closing } from "@/lib/content";
import { AnimatedText } from "./AnimatedText";
import { Reveal } from "./Reveal";
import { Tag } from "./SectionHeading";

/** Two lines, one from each side, meet at the invitation to talk. */
export function ClosingSection() {
  const band = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: band, offset: ["start 0.95", "end 0.8"] });

  return (
    <section
      data-tone="dark"
      data-fit
      className="fit relative overflow-clip bg-onyx text-center text-white max-lg:pt-20"
    >
      <div className="shell flex flex-col items-center">
        <Tag dark>{closing.eyebrow}</Tag>
        <AnimatedText
          text={closing.headline}
          className="display mt-8 max-w-[9.6em] text-[clamp(3.25rem,10.6vw,11rem)] lg:mt-[clamp(0.75rem,3svh,2rem)] lg:max-w-none lg:text-[min(7.4vw,15svh,7.3rem)] lg:[text-wrap:balance] text-[#f1f1f1]"
        />
        <Reveal className="mt-8 lg:mt-[clamp(0.75rem,3svh,2rem)]">
          <p className="lede max-w-[42em] text-white/75">{closing.body}</p>
        </Reveal>
      </div>

      <div
        ref={band}
        aria-hidden
        className="relative mt-4 h-40 lg:mt-0 lg:h-auto lg:min-h-8 lg:grow lg:basis-0"
      >
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          fill="none"
          className="size-full lg:absolute lg:inset-0"
        >
          <m.path
            d="M0 30C420 30 712 40 712 220"
            stroke="#f1f1f1"
            strokeWidth="1.5"
            style={{ pathLength: scrollYProgress }}
          />
          <m.path
            d="M1440 30C1020 30 728 40 728 220"
            stroke="#ff6436"
            strokeWidth="1.5"
            style={{ pathLength: scrollYProgress }}
          />
        </svg>
      </div>

      <div className="shell flex flex-col items-center gap-4 max-lg:pb-20 lg:gap-1">
        <a
          href={links.discuss}
          className="group flex items-center gap-5 rounded-full bg-[#f1f1f1] py-2.5 pl-7 pr-2.5 text-[1.125rem] tracking-[-0.02em] text-onyx transition-colors duration-300 hover:bg-white sm:text-[1.375rem]"
        >
          {closing.primary}
          <span className="relative grid size-12 place-items-center overflow-hidden rounded-full bg-onyx text-white">
            <ArrowRight
              aria-hidden
              size={20}
              className="transition-transform duration-500 ease-weighted group-hover:translate-x-9"
            />
            <ArrowRight
              aria-hidden
              size={20}
              className="absolute -translate-x-9 text-ember transition-transform duration-500 ease-weighted group-hover:translate-x-0"
            />
          </span>
        </a>
        <a
          href={links.work}
          className="group flex min-h-11 items-center gap-1.5 text-[1.0625rem] text-white/80 transition-colors hover:text-white"
        >
          <span className="border-b border-white/30 transition-colors duration-300 group-hover:border-white">
            {closing.secondary}
          </span>
          <ArrowUpRight aria-hidden size={16} />
        </a>
      </div>
    </section>
  );
}
