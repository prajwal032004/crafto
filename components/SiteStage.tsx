"use client";

import { useEffect, useRef } from "react";

/**
 * Runs a concept website's own script once its markup is on the page. The script always wires its
 * controls; it receives GSAP only when the visitor is happy with motion.
 */
export function SiteStage({ html, script, page }: { html: string; script: string; page: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const off = new AbortController();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const show = () => delete document.documentElement.dataset.wait;
    let context: gsap.Context | undefined;

    (async () => {
      const brand = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ script);
      if (off.signal.aborted) return;
      brand.controls?.({ root: el, page, signal: off.signal });
      if (still || !brand.motion) return;
      const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("gsap/SplitText"),
        document.fonts.ready,
      ]);
      if (off.signal.aborted) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);
      context = gsap.context(() => {
        brand.motion({ root: el, page, gsap, ScrollTrigger, SplitText, signal: off.signal });
      }, el);
      ScrollTrigger.refresh();
    })().finally(show);

    return () => {
      off.abort();
      context?.revert();
    };
  }, [script, page]);

  return <div ref={root} dangerouslySetInnerHTML={{ __html: html }} />;
}
