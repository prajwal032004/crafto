"use client";

import { useEffect, type RefObject } from "react";

export async function loadGsap() {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
  ]);
  gsap.registerPlugin(ScrollTrigger);
  return { gsap, ScrollTrigger };
}

export type GsapTools = Awaited<ReturnType<typeof loadGsap>>;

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
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let context: gsap.Context | undefined;
    let version = 0;
    const sync = async () => {
      context?.revert();
      context = undefined;
      const token = ++version;
      if (!motion.matches) return;
      const tools = await loadGsap();
      if (token !== version || !scope.current) return;
      context = tools.gsap.context(() => setup(tools), scope.current);
    };
    void sync();
    motion.addEventListener("change", sync);
    return () => {
      version++;
      motion.removeEventListener("change", sync);
      context?.revert();
    };
    // Set up once per mount; `setup` only reads refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
