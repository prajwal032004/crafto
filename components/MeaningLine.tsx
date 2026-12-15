"use client";

import { useRef } from "react";
import { useScroll, useTransform, type MotionValue } from "framer-motion";
import * as m from "framer-motion/m";
import { site } from "@/lib/config";

const words = site.meaning.replace(/\.$/, "").split(" ");

/** What the name stands for: each word inks in as it scrolls up, then the ember full stop lands. */
export function MeaningLine() {
  const root = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: root, offset: ["start 0.98", "start 0.62"] });
  const dot = useTransform(scrollYProgress, [0.82, 1], [0, 1]);

  return (
    <div ref={root}>
      <p className="meta flex items-center gap-2 text-stone">
        <span aria-hidden className="size-2 rounded-full bg-ember" />
        What {site.name} means
      </p>
      <p className="mt-3 text-[clamp(2.125rem,9vw,3.5rem)] leading-[1] tracking-[-0.05em] text-ink lg:whitespace-nowrap lg:text-[min(5.35vw,5.2rem)]">
        <span className="sr-only">{site.meaning}</span>
        <span aria-hidden>
          {words.map((word, i) => (
            <Word key={i} word={word} at={i / words.length} progress={scrollYProgress} />
          ))}
          <m.span
            data-reveal
            className="-ml-[0.16em] inline-block size-[0.17em] rounded-full bg-ember"
            style={{ scale: dot }}
          />
        </span>
      </p>
    </div>
  );
}

type WordProps = { word: string; at: number; progress: MotionValue<number> };

function Word({ word, at, progress }: WordProps) {
  const opacity = useTransform(progress, [at * 0.8, at * 0.8 + 0.2], [0.14, 1]);
  return (
    <>
      <m.span data-reveal style={{ opacity }}>
        {word}
      </m.span>{" "}
    </>
  );
}
