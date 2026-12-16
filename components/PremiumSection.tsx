"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { links } from "@/lib/config";
import type { Category } from "@/lib/templates/list";

/** The 3D commissions: tall panels, one open at a time, each playing a clip recorded from its own scene. */
export function PremiumSection({ category, body }: { category: Category; body: string }) {
  const { id, name, note, templates } = category;
  const [open, setOpen] = useState(0);
  const root = useRef<HTMLElement>(null);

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
      className="scroll-mt-[7.25rem] bg-[#0b0b0d] py-16 text-white lg:flex lg:h-[calc(100svh-7.25rem)] lg:min-h-[38rem] lg:flex-col lg:py-[clamp(1.5rem,4svh,3rem)]"
    >
      <div className="shell flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
        <div>
          <h2 id={`${id}-title`} className="display text-[clamp(2.75rem,12vw,4.5rem)] lg:text-[min(5.6vw,11svh,6rem)]">
            {name}
          </h2>
          <p className="lede mt-2 text-white/75">{note}</p>
        </div>
        <p className="max-w-[27em] text-[1.0625rem] leading-[1.45] text-white/75">{body}</p>
      </div>
      <ul className="mt-8 flex gap-2 px-2 max-lg:flex-col lg:mt-[clamp(1rem,3.5svh,2.5rem)] lg:min-h-0 lg:grow">
        {templates.map(({ slug, name: title, industry, style }, i) => (
          <li
            key={slug}
            onPointerEnter={() => setOpen(i)}
            onFocus={() => setOpen(i)}
            className={`min-w-0 transition-[flex-grow] duration-700 ease-weighted lg:basis-0 ${open === i ? "lg:grow-[4.2]" : "lg:grow"}`}
          >
            <a
              href={`${links.templates}${slug}/`}
              className="group relative block h-full overflow-hidden bg-[#16161a] max-lg:aspect-[4/3]"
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
                <source src={`/templates-preview/3d/${slug}.mp4`} type="video/mp4" />
              </video>
              <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 lg:p-6">
                <span className="min-w-0">
                  <span className="block text-[1.625rem] leading-[1.1] tracking-[-0.025em] whitespace-nowrap lg:text-[1.875rem]">
                    {title}
                  </span>
                  <span
                    className={`mt-1 block whitespace-nowrap text-white/80 transition-opacity duration-500 ${open === i ? "" : "lg:opacity-0"}`}
                  >
                    {industry}. {style}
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
