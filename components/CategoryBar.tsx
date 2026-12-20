"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = { categories: { id: string; name: string }[] };

/** Stays under the navbar and marks the category on screen. */
export function CategoryBar({ categories }: Props) {
  const [active, setActive] = useState(categories[0].id);
  const list = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  useEffect(() => {
    const ul = list.current!;
    const measure = () => {
      const left = ul.scrollLeft > 1;
      const right = ul.scrollWidth - ul.clientWidth - ul.scrollLeft > 1;
      setEdges(old => old.left === left && old.right === right ? old : { left, right });
    };
    const resize = new ResizeObserver(measure);
    resize.observe(ul);
    for (const item of ul.children) resize.observe(item);
    ul.addEventListener("scroll", measure, { passive: true });
    return () => {
      resize.disconnect();
      ul.removeEventListener("scroll", measure);
    };
  }, []);

  useEffect(() => {
    const sections = categories.map(({ id }) => document.getElementById(id)!);
    const track = () => {
      const line = Math.max(125, window.innerHeight * 0.4);
      const section = sections.findLast(el => el.getBoundingClientRect().top <= line);
      setActive((section ?? sections[0]).id);
    };
    track();
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("resize", track);
    return () => {
      window.removeEventListener("scroll", track);
      window.removeEventListener("resize", track);
    };
  }, [categories]);

  // Keep the current one in view where the list is wider than the screen.
  useEffect(() => {
    const ul = list.current!;
    const link = ul.querySelector<HTMLElement>("[aria-current]");
    if (link) ul.scrollTo({ left: link.offsetLeft - ul.clientWidth / 2 + link.clientWidth / 2 });
  }, [active]);

  return (
    <nav
      aria-label="Template categories"
      className="sticky top-16 z-40 border-b border-ink/12 bg-canvas"
    >
      <div className="shell flex items-center gap-3">
        <ul
          ref={list}
          className="relative flex min-w-0 flex-1 gap-1.5 overflow-x-auto py-1.5 [scrollbar-width:none] motion-safe:scroll-smooth"
        >
          {categories.map(({ id, name }) => (
            <li key={id} className="shrink-0">
              <a
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
                className="meta flex h-11 items-center rounded-full border border-ink/20 px-3.5 text-ink transition-colors duration-200 hover:border-ink hover:bg-fog aria-[current]:border-onyx aria-[current]:bg-onyx aria-[current]:text-white"
              >
                {name}
              </a>
            </li>
          ))}
        </ul>
        {(edges.left || edges.right) && (
          <div className="hidden shrink-0 gap-1.5 border-l border-ink/15 pl-3 md:flex">
            {([-1, 1] as const).map(direction => (
              <button
                key={direction}
                type="button"
                aria-label={direction < 0 ? "Previous categories" : "More categories"}
                disabled={direction < 0 ? !edges.left : !edges.right}
                onClick={() => {
                  const ul = list.current!;
                  ul.scrollBy({ left: direction * ul.clientWidth * 0.75 });
                }}
                className="grid size-11 place-items-center rounded-full bg-ink text-white transition-colors enabled:hover:bg-ember enabled:hover:text-ink disabled:cursor-default disabled:bg-ink/10 disabled:text-ink/40"
              >
                {direction < 0 ? <ChevronLeft size={19} /> : <ChevronRight size={19} />}
              </button>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
