"use client";

import { useEffect, useRef, useState } from "react";
import { useScroll } from "framer-motion";
import * as m from "framer-motion/m";
import { Check } from "lucide-react";
import { collaboration } from "@/lib/services";
import { AnimatedText } from "./AnimatedText";
import { Tag } from "./SectionHeading";

const total = collaboration.length;

/** Step cards scroll past a panel that follows along and doubles as navigation. */
export function Collaboration() {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 0.55", "end 0.55"] });

  // The active step is the last card whose top has passed the middle of the window.
  useEffect(() => {
    const read = () => {
      const middle = window.innerHeight * 0.55;
      const cards = Array.from(list.current?.querySelectorAll("[data-step]") ?? []);
      const passed = cards.filter((el) => el.getBoundingClientRect().top < middle).length;
      setActive(Math.max(0, passed - 1));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  const step = collaboration[active];

  return (
    <section id="collaboration" className="scroll-mt-16 border-t border-ink/10 bg-white py-14 lg:py-16">
      <div className="shell grid gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[max(5rem,calc(50svh-17rem))]">
            <Tag>How we collaborate</Tag>
            <AnimatedText
              text="From first hello to handover."
              className="mt-5 text-[clamp(2.125rem,3.3vw,3.5rem)] leading-[1.02] tracking-[-0.035em] text-graphite"
            />
            <p className="mt-4 max-w-[32em] text-[1.0625rem] leading-[1.4] text-stone">
              A clear, structured process so you always know what is happening, what we need from
              you and what comes next.
            </p>

            <div className="mt-6 hidden border border-ink/10 lg:block">
              <div className="flex items-end justify-between gap-6 px-5 pb-3 pt-4">
                <div className="min-w-0">
                  <p className="meta text-stone">Now viewing</p>
                  <p className="mt-1.5 truncate text-[1.375rem] leading-[1.2] tracking-[-0.03em]">
                    {step.title}
                  </p>
                </div>
                <p className="flex shrink-0 items-baseline gap-2 tabular-nums">
                  <m.span
                    key={step.step}
                    className="text-[3rem] leading-none tracking-[-0.06em]"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    {step.step}
                  </m.span>
                  <span className="text-[0.875rem] text-stone">/ {String(total).padStart(2, "0")}</span>
                </p>
              </div>
              <div className="h-1 bg-ink/10">
                <div
                  className="h-full origin-left bg-onyx transition-transform duration-500 ease-weighted"
                  style={{ transform: `scaleX(${(active + 1) / total})` }}
                />
              </div>
              <ol aria-label="Jump to a step" className="p-1.5">
                {collaboration.map((item, i) => (
                  <li key={item.step}>
                    <a
                      href={`#step-${item.step}`}
                      aria-current={i === active ? "step" : undefined}
                      className={`flex items-center gap-3 px-3 py-1.5 text-[0.9375rem] transition-colors duration-300 ${
                        i === active
                          ? "bg-onyx text-white"
                          : `hover:bg-fog ${i < active ? "text-ink" : "text-stone"}`
                      }`}
                    >
                      <span
                        className={`grid size-5 shrink-0 place-items-center rounded-full font-mono text-[0.6875rem] ${
                          i === active
                            ? "bg-white/20"
                            : i < active
                              ? "bg-onyx text-white"
                              : "border border-ink/25"
                        }`}
                      >
                        {i < active ? <Check size={12} aria-hidden /> : i + 1}
                      </span>
                      {item.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <div className="relative lg:col-span-7">
          <div aria-hidden className="absolute inset-y-0 left-[1.0625rem] w-px bg-ink/15 sm:left-[1.3125rem]">
            <m.div className="size-full origin-top bg-onyx" style={{ scaleY: scrollYProgress }} />
          </div>
          <ol ref={list} className="relative space-y-4">
            {collaboration.map((item, i) => (
              <li
                key={item.step}
                id={`step-${item.step}`}
                data-step
                className="relative scroll-mt-[30svh] pl-12 sm:pl-16"
              >
                <span
                  aria-hidden
                  className={`absolute left-0 top-5 grid size-9 place-items-center rounded-full border font-mono text-[0.75rem] transition-colors duration-500 sm:size-11 ${
                    i <= active ? "border-onyx bg-onyx text-white" : "border-ink/20 bg-canvas text-stone"
                  }`}
                >
                  {item.step}
                </span>
                <div
                  className={`grid gap-x-8 gap-y-4 border p-5 transition-[border-color,background-color] duration-500 sm:p-6 md:grid-cols-[1fr_12.5rem] ${
                    i === active ? "border-onyx bg-canvas" : "border-ink/10"
                  }`}
                >
                  <div>
                    <p className="meta text-stone">Step {item.step}</p>
                    <h3 className="mt-2 text-[1.5rem] leading-[1.1] tracking-[-0.03em]">{item.title}</h3>
                    <p className="mt-2.5 text-[1rem] leading-[1.45] text-stone">{item.text}</p>
                  </div>
                  <ul className="space-y-1 border-ink/10 text-[0.9375rem] leading-[1.35] text-graphite md:border-l md:pl-5">
                    {item.items.map((entry) => (
                      <li key={entry} className="flex gap-2">
                        <span
                          aria-hidden
                          className={`mt-[0.5em] size-1.5 shrink-0 rounded-full transition-colors duration-500 ${
                            i <= active ? "bg-onyx" : "bg-ink/30"
                          }`}
                        />
                        {entry}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
