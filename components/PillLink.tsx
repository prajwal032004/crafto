"use client";

import { ArrowRight } from "lucide-react";

const looks = { outline: "launch-outline", dark: "launch-dark", light: "launch-light" };
export type PillLook = keyof typeof looks;

/** Long enough for the arrow to cross the button before the next page opens. */
const CROSSING = 560;

export const pillClass = (look: PillLook) => `launch ${looks[look]}`;

/** The pill leans towards a mouse, and its colour opens and closes where the pointer is. */
const follow = (event: React.PointerEvent<HTMLElement>) => {
  if (event.pointerType !== "mouse") return;
  const { currentTarget: pill, clientX, clientY } = event;
  const box = pill.getBoundingClientRect();
  const x = (clientX - box.left) / box.width;
  const y = (clientY - box.top) / box.height;
  pill.style.setProperty("--x", `${x * 100}%`);
  pill.style.setProperty("--y", `${y * 100}%`);
  const leaving = event.type === "pointerleave";
  pill.style.setProperty("--lean-x", leaving ? "0px" : `${(x - 0.5) * 14}px`);
  pill.style.setProperty("--lean-y", leaving ? "0px" : `${(y - 0.5) * 10}px`);
};
export const pillPointer = {
  onPointerEnter: follow,
  onPointerMove: follow,
  onPointerLeave: follow,
};

/** The moving parts of an arrow pill. The styles are in globals.css under "Arrow pills". */
export function PillFace({ label }: { label: string }) {
  return (
    <>
      <span aria-hidden className="launch-bloom" />
      <span aria-hidden className="launch-trail" />
      <span className="sr-only">{label}</span>
      <span aria-hidden className="launch-label">
        {Array.from(label, (letter, i) => (
          <span key={i} data-letter={letter} style={{ "--i": i } as React.CSSProperties}>
            {letter}
          </span>
        ))}
      </span>
      <span aria-hidden className="launch-runner">
        <span className="launch-chip">
          <ArrowRight />
          <ArrowRight />
        </span>
      </span>
    </>
  );
}

type Props = { href: string; look?: PillLook; children: string | string[] };

/** Colour opens under the pointer. On click the arrow crosses the pill, then the page opens. */
export function PillLink({ href, look = "outline", children }: Props) {
  const launch = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const link = event.currentTarget;
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if ("launched" in link.dataset) return event.preventDefault();

    link.dataset.launched = "";
    // Cleared afterwards, so the pill is ready again if the visitor comes back.
    setTimeout(() => delete link.dataset.launched, CROSSING + 500);
    const { origin, pathname } = window.location;
    const to = new URL(link.href);
    if (to.origin === origin && to.pathname === pathname) return; // the page scrolls meanwhile
    event.preventDefault();
    setTimeout(() => window.location.assign(to), CROSSING);
  };

  return (
    <a href={href} onClick={launch} {...pillPointer} className={pillClass(look)}>
      <PillFace label={[children].flat().join("")} />
    </a>
  );
}
