"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { links } from "@/lib/config";
import type { Category } from "@/lib/templates/list";
import { useGsap } from "@/lib/useGsap";

/**
 * The 3D commissions: tall panels, one open at a time, each playing a clip recorded from its own scene.
 * `media` says what exists for each one, so a site whose clip is not recorded yet shows its still, or a
 * quiet title card, never an empty frame.
 */
type Media = { poster: boolean; clip: boolean };
type Props = {
  category: Category;
  body: string;
  details: Record<string, string>;
  pages: Record<string, number>;
  media: Record<string, Media>;
};

export function PremiumSection({ category, body, details, pages, media }: Props) {
  const { id, name, note, templates } = category;
  const [open, setOpen] = useState(0);
  const root = useRef<HTMLElement>(null);

  // The panels rise like stage curtains, and the picture inside settles as they do.
  useGsap(root, ({ gsap }) => {
    const panels = gsap.utils.toArray<HTMLElement>("[data-panel]");
    const show = gsap.timeline({ scrollTrigger: { trigger: "[data-panels]", start: "top 82%", once: true } });
    show
      .fromTo(panels, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, stagger: 0.12, ease: "expo.inOut", clearProps: "clipPath" })
      .fromTo("[data-panel] [data-media]", { scale: 1.2 }, { scale: 1, duration: 1.9, stagger: 0.12, ease: "expo.out", clearProps: "transform" }, 0.3);
  });

  // Only the open panel plays, only on screen, and never for people who asked for less motion. A clip is
  // fetched the first time it is asked to play, so the page itself loads none of them.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const clips = [...root.current!.querySelectorAll<HTMLVideoElement>("video[data-media]")];
    const wide = matchMedia("(min-width: 1024px)");
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          const clip = target as HTMLVideoElement;
          const mine = Number(clip.dataset.index);
          if (isIntersecting && (!wide.matches || mine === open)) clip.play().catch(() => {});
          else clip.pause();
        }),
      { threshold: 0.35 },
    );
    clips.forEach((clip) => seen.observe(clip));
    return () => seen.disconnect();
  }, [open]);

  return (
    <section
      ref={root}
      id={id}
      data-tone="dark"
      aria-labelledby={`${id}-title`}
      className="premium relative isolate scroll-mt-[7.25rem] overflow-clip bg-[#09090b] py-16 text-white lg:flex lg:h-[calc(100svh-7.25rem)] lg:min-h-[40rem] lg:flex-col lg:py-[clamp(1.5rem,4svh,3rem)]"
    >
      <div className="shell flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
        <div>
          <p className="meta flex items-center gap-3 text-white/60">
            <span className="premium-live" aria-hidden />
            {templates.length} live 3D sites
          </p>
          <h2 id={`${id}-title`} className="display premium-title mt-3 text-[clamp(2.75rem,12vw,4.5rem)] lg:text-[min(5.4vw,11svh,5.4rem)]">
            {name}
          </h2>
          <p className="lede mt-2 text-white/75">{note}</p>
        </div>
        <p className="max-w-[27em] text-[1.0625rem] leading-[1.45] text-white/70">{body}</p>
      </div>
      <ul data-panels className="mt-8 flex gap-2 px-2 max-lg:flex-col lg:mt-[clamp(1rem,3.5svh,2.5rem)] lg:min-h-0 lg:grow">
        {templates.map(({ slug, name: title, industry, style }, i) => {
          const { poster, clip } = media[slug] ?? { poster: false, clip: false };
          const shut = open !== i;
          return (
            <li
              key={slug}
              onPointerEnter={() => setOpen(i)}
              onFocus={() => setOpen(i)}
              data-open={shut ? undefined : ""}
              className={`premium-panel min-w-0 transition-[flex-grow] duration-700 ease-weighted lg:basis-0 ${shut ? "lg:grow" : "lg:grow-[4.2]"}`}
            >
              <a
                href={`${links.templates}${slug}/`}
                data-panel
                className="group relative block h-full overflow-hidden rounded-[0.35rem] bg-[#141417] ring-1 ring-white/8 ring-inset max-lg:aspect-[4/5] max-sm:max-h-[34rem]"
              >
                {clip ? (
                  <video
                    data-media
                    data-index={i}
                    muted
                    loop
                    playsInline
                    preload="none"
                    aria-hidden
                    tabIndex={-1}
                    poster={poster ? `/templates-preview/3d/${slug}.webp` : undefined}
                    className="absolute inset-0 size-full object-cover"
                  >
                    <source media="(max-width: 1023px)" src={`/templates-preview/3d/${slug}-s.mp4`} type="video/mp4" />
                    <source src={`/templates-preview/3d/${slug}.mp4`} type="video/mp4" />
                  </video>
                ) : poster ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    data-media
                    src={`/templates-preview/3d/${slug}.webp`}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 size-full object-cover"
                  />
                ) : (
                  <span data-media aria-hidden className="premium-blank absolute inset-0 grid place-items-center">
                    <span className="display text-[clamp(5rem,14vw,11rem)] leading-none text-white/[0.07]">{title.charAt(0)}</span>
                  </span>
                )}
                <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/88 via-black/15 via-45% to-black/35" />

                <span aria-hidden className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-4 text-[0.75rem] tracking-[0.14em] uppercase lg:p-5">
                  <span className="tabular-nums text-white/70">{String(i + 1).padStart(2, "0")}</span>
                  <span className={`truncate text-white/70 transition-opacity duration-500 ${shut ? "lg:opacity-0" : "delay-200"}`}>{industry}</span>
                </span>

                {/* A shut panel on a wide screen reads its name upwards, so it never gets cut off. */}
                <span
                  aria-hidden
                  className={`premium-spine absolute bottom-5 left-1/2 hidden -translate-x-1/2 text-[1.375rem] tracking-[-0.02em] whitespace-nowrap text-white transition-opacity duration-300 lg:block ${shut ? "delay-300" : "opacity-0"}`}
                >
                  {title}
                </span>

                <span
                  className={`absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 transition-opacity lg:p-6 ${shut ? "lg:pointer-events-none lg:opacity-0 lg:duration-150" : "delay-300 duration-700"}`}
                >
                  <span className="min-w-0">
                    <span className="block text-[1.75rem] leading-[1.05] tracking-[-0.03em] whitespace-nowrap lg:text-[min(2.4vw,2.5rem)]">
                      {title}
                    </span>
                    <span className="mt-1.5 block text-white/75 lg:w-max">
                      {industry}. {style}. {pages[slug]} pages
                    </span>
                    <span className="mt-3 block max-w-[30em] text-[1.0625rem] leading-[1.45] text-white lg:max-w-[min(34em,44vw)]">
                      {details[slug]}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-onyx transition-colors duration-500 group-hover:bg-ember"
                  >
                    <ArrowUpRight size={20} />
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
