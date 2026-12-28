"use client";

import { useEffect, useRef, useState } from "react";

const hasGraphics = () => {
  const gl = document.createElement("canvas").getContext("webgl2");
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return !!gl;
};

/**
 * Runs a concept website's own script once its markup is on the page. The script always wires its
 * controls; it receives GSAP only when the visitor is happy with motion.
 */
export function SiteStage({ html, script, page }: { html: string; script: string; page: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);

  // A busy or resetting graphics chip can drop the page's 3D. Start the site again once the chip is back.
  useEffect(() => {
    if (run >= 4) return;
    const el = root.current!;
    const off = new AbortController();
    let timer = 0;
    const retry = (wait: number) => {
      timer = window.setTimeout(() => {
        if (document.hidden || !hasGraphics()) retry(Math.min(wait * 2, 15000));
        else setRun(run + 1);
      }, wait);
    };
    // The event does not bubble, so catch it on the way down. Sites that close a view remove its canvas first.
    el.addEventListener("webglcontextlost", () => { if (!timer) retry(800); }, { capture: true, signal: off.signal });
    return () => {
      off.abort();
      clearTimeout(timer);
    };
  }, [script, page, run]);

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
  }, [script, page, run]);

  return <div key={run} ref={root} dangerouslySetInnerHTML={{ __html: html }} />;
}
