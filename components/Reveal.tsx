"use client";

import * as m from "framer-motion/m";

type RevealProps = {
  children?: React.ReactNode;
  className?: string;
  delay?: number;
};

/** Content settles upward once, when it enters the viewport. */
export function Reveal({ children, className, delay }: RevealProps) {
  return (
    <m.div
      data-reveal
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={delay ? { delay, inherit: true } : undefined}
    >
      {children}
    </m.div>
  );
}

/** A hairline that draws itself from left to right. */
export function DrawnLine({ className = "" }: { className?: string }) {
  return (
    <m.span
      aria-hidden
      data-reveal
      className={`block h-px origin-left ${className}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
    />
  );
}
