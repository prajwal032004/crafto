"use client";

import * as m from "framer-motion/m";
import { weighted } from "@/lib/motion";
import { site } from "@/lib/config";

/** The name at the full width of the page margins, rising out of the baseline. */
export function FooterMark() {
  return (
    <div aria-hidden className="@container mt-16 select-none lg:mt-4">
      <m.div
        className="overflow-hidden"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.2 }}
      >
        <m.p
          data-reveal
          className="footer-mark"
          variants={{
            hidden: { y: "100%" },
            shown: { y: 0, transition: { duration: 1.1, ease: weighted } },
          }}
        >
          <span>{site.name}</span>
          <i />
        </m.p>
      </m.div>
    </div>
  );
}
