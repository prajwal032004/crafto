"use client";

import { useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import * as m from "framer-motion/m";
import { stages } from "@/lib/content";
import { StageDrawing } from "./StageDrawing";

/** Phones, tablets, short windows and reduced motion: a vertical timeline. */
export function ProcessList() {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 0.62", "end 0.62"] });

  // The last stage whose top has passed the reading line is the active one.
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const el = list.current;
    if (!el) return;
    const line = p * el.offsetHeight;
    const items = [...el.querySelectorAll("li")];
    setActive(
      Math.max(
        0,
        items.findLastIndex((li) => li.offsetTop <= line),
      ),
    );
  });

  return (
    <div className="shell mt-10 pb-20 pinned:hidden md:mt-16 md:grid md:grid-cols-2 md:gap-10">
      <div className="sticky top-16 z-10 -mx-4 self-start bg-white px-4 pb-4 pt-3 max-md:border-b max-md:border-mist md:top-24 md:mx-0 md:px-0">
        <StageDrawing stage={active} className="mx-auto w-full max-md:max-w-[19rem]" />
      </div>
      <ol ref={list} className="relative mt-8 md:mt-0">
        <span aria-hidden className="absolute bottom-0 left-0 top-0 w-px bg-mist" />
        <m.span
          aria-hidden
          className="absolute bottom-0 left-[-1px] top-0 w-[3px] origin-top bg-ember"
          style={{ scaleY: scrollYProgress }}
        />
        {stages.map((stage, i) => (
          <li key={stage.number} className="pb-14 pl-6 last:pb-2 md:pb-20 md:pl-8">
            <span
              className={`display block text-[4.5rem] transition-colors duration-500 ${
                i === active ? "text-ink" : "text-ash"
              }`}
            >
              {stage.number}
            </span>
            <h3 className="mt-3 text-[1.625rem] leading-[1.05] tracking-[-0.03em] text-graphite">
              {stage.title}
            </h3>
            <p className="lede mt-3 text-stone">{stage.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
