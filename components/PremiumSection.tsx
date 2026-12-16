"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { links } from "@/lib/config";
import type { Category } from "@/lib/templates/list";
import { useGsap } from "@/lib/useGsap";

/** The 3D commissions: tall panels, one open at a time, each playing a clip recorded from its own scene. */
type Props = { category: Category; body: string; details: Record<string, string>; pages: Record<string, number> };

export function PremiumSection({ category, body, details, pages }: Props) {
  const { id, name, note, templates } = category;
  const [open, setOpen] = useState(0);
  const root = useRef<HTMLElement>(null);

  // The panels rise like stage curtains, and the picture inside settles as they do.
  useGsap(root, ({ gsap }) => {
    const panels = gsap.utils.toArray<HTMLElement>("[data-panel]");
    const show = gsap.timeline({ scrollTrigger: { trigger: "[data-panels]", start: "top 82%", once: true } });
    show
      .fromTo(panels, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, stagger: 0.14, ease: "expo.inOut", clearProps: "clipPath" })
      .fromTo("[data-panel] video", { scale: 1.25 }, { scale: 1, duration: 2, stagger: 0.14, ease: "expo.out", clearProps: "transform" }, 0.35);
  });

  // Only the open panel plays, only on screen, and never for people who asked for less motion.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const clips = [...root.current!.querySelectorAll("video")];
    const wide = matchMedia("(min-width: 1024px)");
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          const clip = target as HTMLVideoElement;
          if (isIntersecting && (!wide.matches || clips.indexOf(clip) === open)) clip.play().catch(() => {});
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
      className="scroll-mt-[7.25rem] bg-[#0b0b0d] py-16 text-white lg:flex lg:h-[calc(100svh-7.25rem)] lg:min-h-[40rem] lg:flex-col lg:py-[clamp(1.5rem,4svh,3rem)]"
    >
      <div className="shell flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
        <div>
          <h2 id={`${id}-title`} className="display text-[clamp(2.75rem,12vw,4.5rem)] lg:text-[min(5.4vw,11svh,5.4rem)]">
            {name}
          </h2>
          <p className="lede mt-2 text-white/75">{note}</p>
        </div>
        <p className="max-w-[27em] text-[1.0625rem] leading-[1.45] text-white/75">{body}</p>
      </div>
      <ul data-panels className="mt-8 flex gap-2 px-2 max-lg:flex-col lg:mt-[clamp(1rem,3.5svh,2.5rem)] lg:min-h-0 lg:grow">
        {templates.map(({ slug, name: title, industry, style }, i) => (
          <li
            key={slug}
            onPointerEnter={() => setOpen(i)}
            onFocus={() => setOpen(i)}
            className={`min-w-0 transition-[flex-grow] duration-700 ease-weighted lg:basis-0 ${open === i ? "lg:grow-[4.2]" : "lg:grow"}`}
          >
            <a
              href={`${links.templates}${slug}/`}
              data-panel
              className="group relative block h-full overflow-hidden bg-[#16161a] max-lg:aspect-[4/5] max-sm:max-h-[34rem]"
            >
              <video
                muted
                loop
                playsInline
                preload="none"
                aria-hidden
                tabIndex={-1}
                poster={`/templates-preview/3d/${slug}.webp`}
                className="absolute inset-0 size-full object-cover"
              >
                <source media="(max-width: 1023px)" src={`/templates-preview/3d/${slug}-s.mp4`} type="video/mp4" />
                <source src={`/templates-preview/3d/${slug}.mp4`} type="video/mp4" />
              </video>
              <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 via-45% to-transparent" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 lg:p-6">
                <span className="min-w-0">
                  <span className="block text-[1.625rem] leading-[1.1] tracking-[-0.025em] whitespace-nowrap lg:text-[1.875rem]">
                    {title}
                  </span>
                  <span
                    className={`mt-1 block text-white/80 transition-opacity lg:w-max ${open === i ? "delay-300 duration-700" : "duration-150 lg:opacity-0"}`}
                  >
                    <span className="block">
                      {industry}. {style}. {pages[slug]} pages
                    </span>
                    <span className="mt-3 block max-w-[30em] text-[1.0625rem] leading-[1.45] text-white lg:max-w-[min(34em,44vw)]">
                      {details[slug]}
                    </span>
                  </span>
                </span>
                <span
                  aria-hidden
                  className={`grid size-12 shrink-0 place-items-center rounded-full bg-white text-onyx transition-[background-color,opacity] duration-500 group-hover:bg-ember ${open === i ? "" : "lg:opacity-0"}`}
                >
                  <ArrowUpRight size={20} />
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
