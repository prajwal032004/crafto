"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import * as m from "framer-motion/m";
import { Plus } from "lucide-react";
import { faqs } from "@/lib/services";

/** One answer open at a time. */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="border-t border-ink/15">
      {faqs.map(({ q, a }, i) => {
        const isOpen = open === i;
        return (
          <div key={q} className="border-b border-ink/15">
            <h3>
              <button
                type="button"
                id={`faq-${i}`}
                aria-expanded={isOpen}
                aria-controls={isOpen ? `faq-${i}-answer` : undefined}
                onClick={() => setOpen(isOpen ? null : i)}
                className="group flex w-full items-center justify-between gap-6 py-3.5 text-left"
              >
                <span className="text-[1.1875rem] leading-[1.2] tracking-[-0.02em] sm:text-[1.3125rem]">
                  {q}
                </span>
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-full border transition duration-500 ease-weighted ${
                    isOpen
                      ? "rotate-45 border-onyx bg-onyx text-white"
                      : "border-ink/20 group-hover:border-onyx"
                  }`}
                >
                  <Plus size={16} aria-hidden />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <m.div
                  id={`faq-${i}-answer`}
                  role="region"
                  aria-labelledby={`faq-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45 }}
                  className="overflow-hidden"
                >
                  <p className="max-w-[44em] pb-5 pr-14 text-[1.0625rem] leading-[1.45] text-stone">{a}</p>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
