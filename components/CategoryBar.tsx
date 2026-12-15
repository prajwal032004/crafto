"use client";

import { useEffect, useRef, useState } from "react";

type Props = { categories: { id: string; name: string }[] };

/** Stays under the navbar and marks the category on screen. */
export function CategoryBar({ categories }: Props) {
  const [active, setActive] = useState(categories[0].id);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    categories.forEach(({ id }) => seen.observe(document.getElementById(id)!));
    return () => seen.disconnect();
  }, [categories]);

  // Keep the current one in view where the list is wider than the screen.
  useEffect(() => {
    const ul = list.current!;
    const link = ul.querySelector<HTMLElement>("[aria-current]");
    if (link) ul.scrollTo({ left: link.offsetLeft - ul.clientWidth / 2 + link.clientWidth / 2, behavior: "smooth" });
  }, [active]);

  return (
    <nav
      aria-label="Template categories"
      className="sticky top-16 z-40 border-b border-ink/12 bg-canvas/90 backdrop-blur-[5px]"
    >
      <ul
        ref={list}
        className="shell relative flex gap-1.5 overflow-x-auto py-1.5 [scrollbar-width:none] 2xl:justify-between"
      >
        {categories.map(({ id, name }) => (
          <li key={id} className="shrink-0">
            <a
              href={`#${id}`}
              aria-current={active === id ? "true" : undefined}
              className="meta flex h-10 items-center rounded-full border border-ink/20 px-3.5 text-ink transition-colors duration-300 hover:border-ink aria-[current]:border-onyx aria-[current]:bg-onyx aria-[current]:text-white"
            >
              {name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
