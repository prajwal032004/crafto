"use client";

import { useEffect, type RefObject } from "react";

async function load() {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
  ]);
  gsap.registerPlugin(ScrollTrigger);
  return { gsap, ScrollTrigger };
}

export type GsapTools = Awaited<ReturnType<typeof load>>;

/**
 * Runs `setup` once GSAP has loaded, scoped to `scope`, and reverts it on unmount.
 * GSAP is fetched after first paint and never for visitors who prefer reduced motion,
 * so markup must look finished without it.
 */
export function useGsap(
  scope: RefObject<HTMLElement | null>,
  setup: (tools: GsapTools) => void | (() => void),
) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let disposed = false;
    let context: gsap.Context | undefined;

    load().then((tools) => {
      if (disposed || !scope.current) return;
      context = tools.gsap.context(() => setup(tools), scope.current);
    });

    return () => {
      disposed = true;
      context?.revert();
    };
    // Set up once per mount; `setup` only reads refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
