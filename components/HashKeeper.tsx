"use client";

import { useEffect } from "react";

const CHECK = 120;
const HOLD = 4000;
const INPUTS = ["wheel", "touchstart", "pointerdown", "keydown"];

/**
 * Makes sure links such as /#contact always arrive. Fonts, images and pinned sections can move the
 * page while it loads, so this checks the target until the page has settled and corrects any drift.
 * It lets go as soon as the visitor scrolls, taps or types.
 */
export function HashKeeper() {
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const release = () => {
      clearInterval(timer);
      timer = undefined;
    };

    const keep = () => {
      release();
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const until = performance.now() + HOLD;
      let last = -1;
      timer = setInterval(() => {
        const target = document.getElementById(id);
        if (!target || performance.now() > until) return release();
        // Wait for any scroll already under way to finish.
        const still = Math.abs(window.scrollY - last) < 1;
        last = window.scrollY;
        if (!still) return;
        const room =
          (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) +
          (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
        if (Math.abs(target.getBoundingClientRect().top - room) > 2)
          target.scrollIntoView({ behavior: "instant", block: "start" });
      }, CHECK);
    };

    const click = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.<HTMLAnchorElement>("a[href*='#']");
      if (!link || link.pathname !== window.location.pathname) return;
      // The address changes after this event, then the page starts to scroll.
      setTimeout(() => window.location.hash === link.hash && keep(), 60);
    };

    keep();
    window.addEventListener("hashchange", keep);
    window.addEventListener("load", keep);
    document.addEventListener("click", click);
    INPUTS.forEach((name) => window.addEventListener(name, release, { passive: true }));
    return () => {
      release();
      window.removeEventListener("hashchange", keep);
      window.removeEventListener("load", keep);
      document.removeEventListener("click", click);
      INPUTS.forEach((name) => window.removeEventListener(name, release));
    };
  }, []);

  return null;
}
