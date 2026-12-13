"use client";

import * as m from "framer-motion/m";
import { weighted } from "@/lib/motion";

/** Word-by-word masked reveal. Screen readers get the sentence in one piece. */
export function AnimatedText({ text, className }: { text: string; className?: string }) {
  return (
    <h2 className={className}>
      <span className="sr-only">{text}</span>
      <m.span
        aria-hidden
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      >
        {text.split(" ").map((word, i) => (
          <span key={i}>
            {/* Padding keeps descenders inside the mask. */}
            <span className="-mb-[0.16em] inline-block overflow-hidden pb-[0.16em] align-top">
              <m.span
                data-reveal
                className="inline-block"
                variants={{
                  hidden: { y: "118%" },
                  shown: { y: 0, transition: { duration: 0.75, ease: weighted, delay: i * 0.045 } },
                }}
              >
                {word}
              </m.span>
            </span>{" "}
          </span>
        ))}
      </m.span>
    </h2>
  );
}
