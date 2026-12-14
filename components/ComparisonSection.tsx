"use client";

import * as m from "framer-motion/m";
import { standard } from "@/lib/content";
import { weighted } from "@/lib/motion";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/** Left half of each rule: a wavering line, different for every concern. */
const wavers = [
  "M0 20C40 4 70 36 120 20S190 8 240 22 320 34 360 18 440 10 500 20",
  "M0 20C60 20 80 2 110 22S150 38 200 20 300 20 340 20 380 0 420 22 460 24 500 20",
  "M0 20C80 20 130 32 180 26S260 6 310 14 400 34 440 24 480 20 500 20",
  "M0 20C20 2 60 2 80 20S130 38 160 20 210 2 240 20 290 36 320 20 380 8 410 20 460 24 500 20",
  "M0 20C120 20 220 20 300 20S340 0 365 8 395 40 420 32 450 20 500 20",
];

export function ComparisonSection() {
  const { rows, concernLabel, tevanzaLabel, eyebrow, headline, body } = standard;

  return (
    <section id="standard" data-fit className="fit bg-canvas max-lg:py-20">
      <div className="shell lg:flex lg:grow lg:flex-col">
        <SectionHeading eyebrow={eyebrow} headline={headline} body={body} />

        <div className="relative mt-14 lg:mt-[clamp(0.75rem,3svh,3rem)] lg:flex lg:grow lg:flex-col">
          {/* The Tevanza column sits on its own surface */}
          <div aria-hidden className="absolute inset-y-0 left-1/2 right-0 bg-white max-md:hidden" />

          <div aria-hidden className="relative grid grid-cols-2 max-md:hidden">
            <p className="meta py-6 text-stone lg:py-[clamp(0.5rem,1.8svh,1.5rem)]">
              {concernLabel}
            </p>
            <p className="meta py-6 pl-8 text-ink lg:py-[clamp(0.5rem,1.8svh,1.5rem)]">
              {tevanzaLabel}
            </p>
          </div>

          <ul className="relative max-md:space-y-3 lg:flex lg:grow lg:flex-col">
            {rows.map((row, i) => (
              <li
                key={row.concern}
                className="relative grid max-md:bg-white max-md:p-5 md:grid-cols-2 lg:grow lg:items-center"
              >
                <Reveal className="md:py-9 md:pr-10 lg:py-[clamp(0.375rem,1.3svh,1.75rem)]">
                  <p>
                    <span className="meta mb-2 block text-stone md:sr-only">{concernLabel}: </span>
                    <span className="block text-[1.25rem] leading-[1.15] tracking-[-0.02em] text-stone lg:text-[clamp(1.0625rem,2.6svh,1.5rem)]">
                      {row.concern}
                    </span>
                  </p>
                </Reveal>

                {/* The rule wavers through the concern, then runs straight */}
                <m.div
                  aria-hidden
                  data-reveal
                  className="relative my-3 h-10 md:absolute md:inset-x-0 md:-top-5 md:my-0"
                  initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
                  whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
                  viewport={{ once: true, margin: "0px 0px -2% 0px" }}
                  transition={{ duration: 1.3, ease: weighted }}
                >
                  <svg
                    viewBox="0 0 1000 40"
                    preserveAspectRatio="none"
                    fill="none"
                    className="size-full"
                  >
                    <path d={wavers[i]} stroke="#8d8c8f" vectorEffect="non-scaling-stroke" />
                    <path
                      d="M500 20h500"
                      stroke="#161616"
                      strokeWidth="1.5"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                  <span className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember" />
                </m.div>

                <Reveal
                  className="md:py-9 md:pl-8 md:pr-6 lg:py-[clamp(0.375rem,1.3svh,1.75rem)]"
                  delay={0.2}
                >
                  <p>
                    <span className="meta mb-2 block text-ink md:sr-only">{tevanzaLabel}: </span>
                    <span className="block text-[1.5rem] leading-[1.1] tracking-[-0.03em] text-ink lg:text-[clamp(1.125rem,3svh,2rem)]">
                      {row.tevanza}
                    </span>
                  </p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
