"use client";

import { useEffect, useRef, useState } from "react";
import { PillLink } from "./PillLink";
import { links } from "@/lib/config";
import type { Category } from "@/lib/templates/list";
import { useGsap } from "@/lib/useGsap";

type Props = {
  category: Category;
  body: string;
  details: Record<string, string>;
  pages: Record<string, number>;
  media: Record<string, { poster: boolean; clip: boolean }>;
};

/** The 3D sites fill the whole window, one at a time. The reel along the bottom changes which one is playing. */
export function PremiumSection({ category, body, details, pages, media }: Props) {
  const { id, name, templates } = category;
  const [[open, last], setOpen] = useState([0, 0]);
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reel = useRef<HTMLDivElement>(null);
  const { slug, name: title, industry } = templates[open];
  const poster = (key: string) => (media[key].poster ? `/templates-preview/3d/${key}.webp` : undefined);

  const choose = (i: number) => {
    if (i === open) return;
    setOpen([i, open]);
    const row = reel.current!, item = row.children[i] as HTMLElement;
    row.scrollTo({ left: item.offsetLeft - (row.clientWidth - item.clientWidth) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  useGsap(root, ({ gsap }) => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      gsap.from("[data-screen]", {
        clipPath: "inset(14% 9% 0% 9% round 18px)",
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top 92%", end: "top top", scrub: 0.35 },
      });
    });
    return () => mm.revert();
  });

  useEffect(() => {
    const clip = video.current;
    if (!clip) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const play = () => {
      if (visible && !reduced.matches && !document.hidden) clip.play().catch(() => {});
      else clip.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.35;
      play();
    }, { threshold: 0.35 });
    observer.observe(clip);
    reduced.addEventListener("change", play);
    document.addEventListener("visibilitychange", play);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", play);
      document.removeEventListener("visibilitychange", play);
      clip.pause();
    };
  }, [slug]);

  return (
    <section ref={root} id={id} data-tone="dark" aria-labelledby={`${id}-title`} className="pm">
      <div data-screen className="pm-screen">
        <img src={poster(templates[last].slug)} alt="" aria-hidden />
        <div key={slug} className="pm-new">
          {media[slug].clip ? (
            <video ref={video} muted loop playsInline preload="none" aria-hidden tabIndex={-1} poster={poster(slug)}>
              <source media="(max-width: 767px)" src={`/templates-preview/3d/${slug}-s.mp4`} type="video/mp4" />
              <source src={`/templates-preview/3d/${slug}.mp4`} type="video/mp4" />
            </video>
          ) : (
            <img src={poster(slug)} alt="" />
          )}
        </div>
      </div>
      <div className="shell pm-in">
        <header className="pm-head">
          <h2 id={`${id}-title`} className="display">{name}</h2>
          <p className="lede">{body}</p>
        </header>
        <div className="pm-now" aria-live="polite">
          <div key={slug} className="pm-text">
            <h3 className="display">{title}</h3>
            <p className="meta">{industry}<span>{pages[slug] === 1 ? "Walk-through tour" : `${pages[slug]} pages`}</span></p>
            <p className="lede">{details[slug]}</p>
            <PillLink href={`${links.templates}${slug}/`} look="light">{`Open ${title}`}</PillLink>
          </div>
        </div>
        <div ref={reel} role="group" aria-label="Choose a 3D site to preview" className="pm-reel">
          {templates.map((site, i) => (
            <button key={site.slug} type="button" aria-pressed={i === open} onClick={() => choose(i)}>
              <img src={poster(site.slug)} alt="" loading="lazy" decoding="async" />
              <span>{site.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
