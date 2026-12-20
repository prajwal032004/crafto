"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDownRight, ArrowLeft, ArrowRight } from "lucide-react";
import { links } from "@/lib/config";
import { services, servicesPage } from "@/lib/services";
import { useGsap } from "@/lib/useGsap";
import styles from "@/app/services/services.module.css";
import { PillLink } from "./PillLink";
import { Tag } from "./SectionHeading";

export function ServicesMain({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGsap(root, ({ gsap }) => {
    const page = root.current!;
    for (const article of page.querySelectorAll("[data-service]")) {
      const trigger = { trigger: article, start: "top 92%", once: true };
      gsap.timeline({ scrollTrigger: trigger, defaults: { ease: "power3.out" } })
        .from(article.querySelector("[data-rule]"), { scaleX: 0, duration: 0.85 })
        .from(article.querySelector("[data-label]"), { x: -22, opacity: 0, duration: 0.7 }, 0.1)
        .from(article.querySelectorAll("[data-features] li > *"), {
          y: 16, opacity: 0, duration: 0.55, stagger: 0.035,
        }, 0.16);

      const symbol = article.querySelector("[data-symbol] img");
      gsap.fromTo(symbol, { rotate: -9, yPercent: 12 }, {
        rotate: 6, yPercent: -5, ease: "none",
        scrollTrigger: { trigger: article, start: "top bottom", end: "bottom top", scrub: 0.5 },
      });
    }
    const included = page.querySelector("#included");
    if (included) {
      gsap.from(included.querySelectorAll("li"), {
        x: -14, opacity: 0, duration: 0.5, stagger: 0.045, ease: "power2.out",
        scrollTrigger: { trigger: included, start: "top 82%", once: true },
      });
    }
  });
  return <main ref={root} id="top">{children}</main>;
}

export function ServicesHero() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const touch = useRef<number | null>(null);
  const change = (step: number) => setActive((i) => (i + step + services.length) % services.length);
  const current = services[active];
  const selectSymbol = useRef<((index: number) => void) | null>(null);
  useEffect(() => { selectSymbol.current?.(active); }, [active]);

  useGsap(root, ({ gsap }) => {
    const hero = root.current!;
    const stage = hero.querySelector<HTMLElement>("[data-stage]")!;
    const off = new AbortController();
    const state = { index: Number(stage.dataset.index), x: 0, y: 0, progress: 0, spin: 0 };
    const moduleUrl = "/services/icons.js";
    import(/* webpackIgnore: true */ /* turbopackIgnore: true */ moduleUrl)
      .then(({ icons }) => {
        if (!off.signal.aborted) return icons(stage, off.signal, state);
      })
      .catch(() => { stage.dataset.three = "none"; });
    selectSymbol.current = (index) => {
      if (index === state.index) return;
      state.index = index;
      gsap.fromTo(state, { spin: -1.15 }, {
        spin: 0, ease: "power3.out", duration: 0.78, overwrite: "auto",
      });
    };
    gsap.from(stage, { scale: 0.84, rotation: -9, duration: 1.1, ease: "power3.out" });
    gsap.from(hero.querySelectorAll("nav a"), {
      y: 14, opacity: 0.5, stagger: 0.055, duration: 0.7, ease: "power3.out",
    });
    gsap.to(state, {
      progress: 1, ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.45 },
    });

    const tiltX = gsap.quickTo(state, "x", { duration: 0.65, ease: "power3.out" });
    const tiltY = gsap.quickTo(state, "y", { duration: 0.65, ease: "power3.out" });
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = stage.getBoundingClientRect();
      tiltX((0.5 - (event.clientY - rect.top) / rect.height) * 0.55);
      tiltY(((event.clientX - rect.left) / rect.width - 0.5) * 0.92);
    };
    const reset = () => { tiltX(0); tiltY(0); };
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerleave", reset);
    return () => {
      off.abort();
      selectSymbol.current = null;
      gsap.killTweensOf(state);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", reset);
    };
  });

  return (
    <section ref={root} data-tone="dark" className={styles.hero}>
      <div className={`shell ${styles.inner}`}>
        <div className={styles.copy}>
          <Tag dark>{servicesPage.eyebrow}</Tag>
          <h1 className="display">
            <span className="sr-only">{servicesPage.title.join(" ")}</span>
            {servicesPage.title.map((line, i) => (
              <span key={line} aria-hidden className="hero-word" style={{ "--i": i * 2 } as React.CSSProperties}>
                <span>{line}</span>
              </span>
            ))}
          </h1>
          <div className="hero-fade">
            <p className="lede">{servicesPage.intro}</p>
            <div className={styles.actions}>
              <PillLink href={links.discuss} look="light">Start a project</PillLink>
              <a className="meta" href="#included">What’s included <ArrowDownRight size={16} /></a>
            </div>
          </div>
        </div>
        <div className={styles.showcase} role="group" aria-label="Explore services">
          <div data-stage data-index={active} aria-hidden className={styles.stage}
            onTouchStart={(e) => { touch.current = e.touches.length === 1 ? e.touches[0].clientX : null; }}
            onTouchCancel={() => { touch.current = null; }}
            onTouchEnd={(e) => {
              if (touch.current === null) return;
              const distance = touch.current - e.changedTouches[0].clientX;
              if (Math.abs(distance) > 45) change(Math.sign(distance));
              touch.current = null;
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/services/${current.visual}.webp`} alt="" width="900" height="710" draggable={false} />
          </div>
          <div className={styles.controls}>
            <a className="meta" href={`#${current.slug}`} aria-live="polite">
              <span>{current.index} / {String(services.length).padStart(2, "0")}</span> {current.title} <ArrowDownRight size={16} />
            </a>
            <button type="button" onClick={() => change(-1)} aria-label="Previous service"><ArrowLeft size={19} /></button>
            <button type="button" onClick={() => change(1)} aria-label="Next service"><ArrowRight size={19} /></button>
          </div>
        </div>
        <nav aria-label="Services" className={styles.index}>
          {services.map(({ index, title, slug }, i) => (
            <a key={slug} href={`#${slug}`} data-selected={active === i}
              onPointerEnter={(e) => { if (e.pointerType === "mouse") setActive(i); }}
              onFocus={() => setActive(i)}>
              <span className="meta">{index}<ArrowDownRight size={17} /></span>
              {title}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
