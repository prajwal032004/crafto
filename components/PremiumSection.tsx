"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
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

export function PremiumSection({ category, body, details, pages, media }: Props) {
  const { id, name, templates } = category;
  const [open, setOpen] = useState(0);
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const { slug, name: title, industry } = templates[open];
  const move = (step: number) => setOpen(i => (i + step + templates.length) % templates.length);
  const poster = (key: string) => media[key].poster ? `/templates-preview/3d/${key}.webp` : undefined;

  useGsap(root, ({ gsap }) => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const stage = root.current!.querySelector("[data-screen]");
      gsap.timeline({ scrollTrigger: { trigger: stage, start: "top 98%", end: "top 48%", scrub: 0.35 } })
        .from(stage, { clipPath: "inset(8% 20% round 12px)", ease: "power2.out" })
        .from("[data-choice]", { xPercent: 12, opacity: 0.3, stagger: 0.04 }, 0);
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
    <section ref={root} id={id} data-tone="dark" aria-labelledby={`${id}-title`}
      className="premium relative isolate overflow-clip bg-[#09090b] py-10 text-white lg:py-[5svh]">
      <div className="shell">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 lg:mb-9">
          <div>
            <p className="meta flex items-center gap-3 text-white/70">
              <span className="premium-live" aria-hidden /> {templates.length} live 3D sites
            </p>
            <h2 id={`${id}-title`} className="display premium-title mt-3 text-[clamp(2rem,9vw,4.5rem)]">{name}</h2>
          </div>
          <p className="max-w-[26em] leading-snug text-white/75">{body}</p>
        </div>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2.35fr)_minmax(18rem,1fr)] lg:gap-9">
          <div data-screen className="min-w-0">
            <a href={`${links.templates}${slug}/`} className="group block" aria-label={`Open ${title} website`}>
              <div key={slug} className="premium-frame relative aspect-video w-full overflow-hidden rounded-lg bg-white/5">
                {media[slug].clip ? (
                  <video ref={video} muted loop playsInline preload="none" aria-hidden tabIndex={-1}
                    poster={poster(slug)} className="size-full object-contain">
                    <source media="(max-width: 767px)" src={`/templates-preview/3d/${slug}-s.mp4`} type="video/mp4" />
                    <source src={`/templates-preview/3d/${slug}.mp4`} type="video/mp4" />
                  </video>
                ) : (
                  <img src={poster(slug)} alt="" className="size-full object-contain" />
                )}
                <span className="meta absolute right-3 bottom-3 flex items-center gap-3 rounded-full bg-white px-4 py-3 text-ink transition-colors group-hover:bg-ember">
                  Open site <ArrowUpRight size={16} />
                </span>
              </div>
            </a>
            <div className="mt-5 flex items-start justify-between gap-3">
              <div aria-live="polite">
                <p className="meta text-white/60">{industry} · {pages[slug] === 1 ? "Walk-through tour" : `${pages[slug]} pages`}</p>
                <h3 className="mt-1 text-3xl tracking-tight sm:text-4xl">{title}</h3>
              </div>
              <div className="flex gap-2">
                {[-1, 1].map(step => (
                  <button key={step} type="button" aria-label={step < 0 ? "Previous preview" : "Next preview"}
                    onClick={() => move(step)} className="grid size-11 place-items-center rounded-full border border-white/30 hover:bg-white/15">
                    {step < 0 ? <ArrowLeft size={19} /> : <ArrowRight size={19} />}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-2 min-h-[4.5em] max-w-[42em] leading-normal text-white/75 sm:min-h-[3em]">{details[slug]}</p>
          </div>
          <div role="group" aria-label="Select a website preview" className="grid grid-cols-3 gap-1.5 max-lg:order-first sm:grid-cols-6 sm:gap-3 lg:flex lg:flex-col lg:gap-0">
            {templates.map((site, i) => (
              <button key={site.slug} data-choice type="button" aria-pressed={i === open}
                onClick={() => setOpen(i)}
                className="group flex flex-col items-center gap-2 border-t-2 border-white/15 pt-2 text-white/65 transition-colors hover:text-white aria-pressed:border-ember aria-pressed:text-white lg:flex-row lg:gap-4 lg:py-[1.25svh] lg:text-left">
                <img src={poster(site.slug)} alt="" loading="lazy" className="aspect-[4/3] w-full rounded object-cover opacity-60 group-hover:opacity-100 group-aria-pressed:opacity-100 lg:w-[30%] lg:max-h-20" />
                <span className="text-xs leading-tight sm:text-base lg:text-xl">
                  {site.name}
                  <span className="meta mt-1 hidden text-white/55 lg:block">{site.industry}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
