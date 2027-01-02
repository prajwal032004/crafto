"use client";

import { useEffect, useRef, useState } from "react";

type Props = { categories: { id: string; name: string }[] };

/** Stays under the navbar and marks the category on screen. */
export function CategoryBar({ categories }: Props) {
  const [active, setActive] = useState(categories[0].id);
  const list = useRef<HTMLUListElement>(null);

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
    <nav aria-label="Template categories" className="ct-bar">
      <div className="shell">
        <ul ref={list} className="motion-safe:scroll-smooth">
          {categories.map(({ id, name }) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={active === id ? "true" : undefined}>{name}</a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
