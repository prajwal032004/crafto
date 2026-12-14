"use client";

import { useRef, useState } from "react";
import { useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import * as m from "framer-motion/m";
import { approach, stages } from "@/lib/content";
import { Tag } from "./SectionHeading";
import { StageDrawing } from "./StageDrawing";

const count = stages.length;

/** Desktop: a pinned stage. Scroll, or a click on the ruler, moves through it. */
export function ProcessTimeline() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) =>
    setActive(Math.max(0, Math.min(count - 1, Math.floor(p * count)))),
  );

  const clipPath = useTransform(scrollYProgress, (p) => `inset(0 ${(1 - p) * 100}% 0 0)`);
  const x = useTransform(scrollYProgress, (p) => `${p * 100}%`);

  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const distance = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (distance * (i + 0.5)) / count, behavior: "smooth" });
  };

  return (
    <div ref={track} className="hidden h-[420vh] pinned:block">
      <div
        data-fit
        className="sticky top-0 flex h-svh flex-col overflow-clip pb-[clamp(0.75rem,3svh,2rem)] pt-[calc(4rem+clamp(0.75rem,3svh,2.5rem))]"
      >
        <div className="shell grid shrink-0 grid-cols-12 items-end gap-x-10">
          <div className="col-span-8">
            <Tag>{approach.eyebrow}</Tag>
            <h2 className="mt-3 text-[clamp(1.5rem,min(2.4vw,5.4svh),2.75rem)] leading-[1.05] tracking-[-0.035em] text-graphite">
              {approach.headline}
            </h2>
          </div>
          <p className="col-span-4 text-[0.9375rem] leading-[1.4] text-stone">{approach.body}</p>
        </div>
        <div className="shell grid min-h-0 grow grid-cols-12 items-center gap-3">
          <div className="relative col-span-5 h-full">
            {stages.map((stage, i) => (
              <div
                key={stage.number}
                aria-hidden={i !== active}
                className={`absolute inset-0 flex flex-col justify-center transition-[opacity,transform,translate] ease-weighted ${
                  i === active
                    ? "opacity-100 delay-150 duration-700"
                    : `opacity-0 duration-300 ${i < active ? "-translate-y-6" : "translate-y-6"}`
                }`}
              >
                <span className="display text-[min(15vw,25svh)] text-ink">{stage.number}</span>
                <h3 className="mt-[clamp(0.5rem,2svh,1rem)] max-w-[14em] text-[clamp(1.5rem,min(2.9vw,5svh),2.75rem)] leading-none tracking-[-0.035em] text-graphite">
                  {stage.title}
                </h3>
                <p className="lede mt-[clamp(0.5rem,1.6svh,1rem)] max-w-[27em] text-stone">
                  {stage.body}
                </p>
              </div>
            ))}
          </div>
          <div className="col-span-7 flex h-full min-h-0 items-center justify-end py-[clamp(0.5rem,2.4svh,1.5rem)]">
            <StageDrawing stage={active} className="max-h-full w-full" />
          </div>
        </div>

        <div className="shell shrink-0">
          <div className="relative h-8">
            <div className="ruler absolute inset-0 border-b border-mist text-mist" />
            <m.div
              className="ruler absolute inset-0 border-b border-ink text-ink"
              style={{ clipPath }}
            />
            <m.div className="absolute inset-0" style={{ x }}>
              <span className="absolute -top-1 bottom-0 left-0 w-[3px] -translate-x-1/2 bg-ember" />
            </m.div>
          </div>
          <ol className="grid grid-cols-6">
            {stages.map((stage, i) => (
              <li key={stage.number}>
                <button
                  type="button"
                  aria-current={i === active ? "step" : undefined}
                  onClick={() => goTo(i)}
                  className={`flex w-full flex-col gap-1.5 pr-4 pt-3 text-left transition-colors duration-300 hover:text-ink ${
                    i === active ? "text-ink" : "text-[#737274]"
                  }`}
                >
                  <span className="meta">{stage.number}</span>
                  <span className="min-h-[2.4em] text-[0.9375rem] leading-[1.15] tracking-[-0.015em]">
                    {stage.title}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
