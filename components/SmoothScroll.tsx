"use client";

import { useEffect } from "react";
import type Lenis from "lenis";

/**
 * Eases wheel and trackpad scrolling across the site. Touch keeps its native momentum,
 * and visitors who prefer reduced motion keep the browser's own scrolling.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let disposed = false;
    let lenis: Lenis | undefined;

    import("lenis").then(({ default: Smooth }) => {
      if (disposed) return;
      lenis = new Smooth({
        autoRaf: true,
        anchors: true,
        lerp: 0.085,
        prevent: (node) => node.tagName === "DIALOG",
      });
    });

    return () => {
      disposed = true;
      lenis?.destroy();
    };
  }, []);

  return null;
}
