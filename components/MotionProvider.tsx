"use client";

import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import { weighted } from "@/lib/motion";

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.75, ease: weighted }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
