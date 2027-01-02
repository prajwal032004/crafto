"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { links } from "@/lib/config";
import type { Category } from "@/lib/templates/list";

type Props = { category: Category; pages: Record<string, number>; flip: boolean };

/** One industry to a screen: its five sites in a list, and the one you point at opened large beside it. On phones the same list is a row of cards to swipe. */
export function CategoryStage({ category: { id, name, note, templates }, pages, flip }: Props) {
  const [open, setOpen] = useState(0);
  const href = (slug: string) => `${links.templates}${slug}/`;

  return (
    <section id={id} data-category data-flip={flip || undefined} aria-labelledby={`${id}-title`} className="ct-cat">
      <div aria-hidden className="ct-glow">
        {templates.map(({ slug }, i) => (
          <img key={slug} src={`/templates-preview/wall/${slug}.webp`} alt="" loading="lazy" decoding="async" data-on={i === open} />
        ))}
      </div>
      <div className="shell ct-in">
        <header className="ct-head">
          <h2 id={`${id}-title`} className="display">{name}</h2>
          <p className="lede">{note}</p>
        </header>
        <div className="ct-body">
          <a href={href(templates[open].slug)} tabIndex={-1} aria-hidden className="ct-window">
            {templates.map(({ slug }, i) => (
              <img key={slug} src={`/templates-preview/lead/${slug}.webp`} alt="" loading="lazy" decoding="async" draggable={false} data-on={i === open} />
            ))}
            <span className="ct-open">Open site <ArrowUpRight size={18} /></span>
          </a>
          <ul className="ct-list">
            {templates.map(({ slug, name: title, industry, style }, i) => (
              <li key={slug}>
                <a href={href(slug)} data-on={i === open} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)} onFocus={() => setOpen(i)}>
                  <picture className="ct-thumb">
                    <source media="(max-width: 63.99rem)" srcSet={`/templates-preview/card/${slug}.webp`} />
                    <img src={`/templates-preview/wall/${slug}.webp`} alt="" loading="lazy" decoding="async" draggable={false} />
                  </picture>
                  <span className="ct-name">
                    <strong>{title}</strong>
                    <span>{industry}. {style}.</span>
                  </span>
                  <span className="ct-pages">{pages[slug] > 1 ? `${pages[slug]} pages` : "Homepage"}</span>
                  <ArrowUpRight aria-hidden size={22} className="ct-arrow" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
