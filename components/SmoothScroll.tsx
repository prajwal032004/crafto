"use client";

import { useEffect } from "react";
import { loadGsap } from "@/lib/useGsap";

/**
 * Eases wheel and trackpad scrolling across the site. Touch keeps its native momentum,
 * and visitors who prefer reduced motion keep the browser's own scrolling.
 */
export function SmoothScroll() {
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let release: (() => void) | undefined;
    let version = 0;

    const sync = async () => {
      release?.();
      release = undefined;
      const token = ++version;
      if (!motion.matches) return;

      // Standalone template previews have their own animation engines.
      const studio = document.querySelector("[data-studio-nav]");
      const [{ default: Smooth }, tools] = await Promise.all([
        import("lenis"), studio ? loadGsap() : null,
      ]);
      if (token !== version) return;
      const home = !!studio && !!document.getElementById("contact");
      const lenis = new Smooth({
        autoRaf: !tools,
        anchors: !home,
        lerp: tools ? 0.105 : 0.085,
        prevent: (node) => node.tagName === "DIALOG" ||
          (node.tagName === "TEXTAREA" && (!home || node.scrollHeight > node.clientHeight + 1)),
      });
      // Let Lenis own the entire trip. A native fragment jump would otherwise
      // paint the destination for one frame before the animation starts.
      const followAnchor = (event: MouseEvent) => {
        if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        const link = (event.target as Element).closest<HTMLAnchorElement>("a[href*='#']");
        if (!link || link.target || link.hasAttribute("download") || !link.hash ||
          link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return;
        const target = document.getElementById(link.hash.slice(1));
        if (!target) return;
        event.preventDefault();
        if (location.hash !== link.hash) history.pushState(null, "", link.hash);

        const distance = Math.abs(target.getBoundingClientRect().top);
        lenis.scrollTo(target, {
          duration: Math.min(1.55, .55 + .3 * Math.sqrt(distance / window.innerHeight)),
          easing: t => t * t * (3 - 2 * t),
          onComplete: () => {
            if (target.hasAttribute("tabindex")) target.focus({ preventScroll: true });
          },
        });
      };
      if (home) document.addEventListener("click", followAnchor);
      const tick = (seconds: number) => lenis.raf(seconds * 1000);
      if (tools) {
        lenis.on("scroll", () => tools.ScrollTrigger.update());
        tools.gsap.ticker.add(tick, false, true);
      }
      release = () => {
        document.removeEventListener("click", followAnchor);
        tools?.gsap.ticker.remove(tick);
        lenis.destroy();
      };
    };
    void sync();
    motion.addEventListener("change", sync);
    return () => {
      version++;
      motion.removeEventListener("change", sync);
      release?.();
    };
  }, []);

  return null;
}
